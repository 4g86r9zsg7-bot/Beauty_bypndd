-- Reserve inventory atomically when a pending order is inserted, and reclaim
-- offer quotas when an admin reactivates a cancelled order.
-- This migration is intentionally forward-only and does not rewrite existing orders.

DO $preflight$
BEGIN
  IF to_regclass('public.products') IS NULL
     OR to_regclass('public.orders') IS NULL
     OR to_regclass('public.offers') IS NULL
     OR to_regclass('public.offer_items') IS NULL
     OR to_regprocedure('public.place_order2(jsonb,jsonb,text)') IS NULL
     OR to_regprocedure('public.offers_discount(uuid[],numeric[],boolean)') IS NULL
     OR to_regprocedure('public.apply_stock(jsonb,integer)') IS NULL
     OR to_regprocedure('public.set_order_status(uuid,text)') IS NULL
     OR to_regprocedure('public.cancel_order(integer,text)') IS NULL
     OR to_regprocedure('public.is_admin()') IS NULL
     OR to_regprocedure('public.offers_release()') IS NULL
     OR NOT EXISTS (
       SELECT 1
       FROM pg_trigger
       WHERE tgrelid = 'public.orders'::regclass
         AND tgname = 'orders_offers_release'
         AND NOT tgisinternal
     ) THEN
    RAISE EXCEPTION 'Order inventory preflight failed: expected live order, stock, and offer release objects are missing';
  END IF;
END;
$preflight$;

-- Restrict automatic offer scans to offers that can actually match this cart.
-- Without this, the legacy loops lock unrelated offers in created_at order,
-- undoing the deterministic UUID pre-lock above and serializing unrelated checkouts.
DO $offer_scope$
DECLARE
  v_definition text;
  v_old text;
  v_new text;
BEGIN
  v_definition := pg_get_functiondef('public.place_order2(jsonb,jsonb,text)'::regprocedure);
  v_definition := replace(v_definition, E'\r\n', E'\n');

  v_old := $old$      WHERE kind = 'pack'
        AND active$old$;
  v_new := $new$      WHERE kind = 'pack'
        AND active
        AND EXISTS (
          SELECT 1
          FROM public.offer_items AS scoped_item
          WHERE scoped_item.offer_id = offers.id
            AND scoped_item.product_id IN (
              SELECT DISTINCT (cart.value->>'id')::uuid
              FROM pg_catalog.jsonb_array_elements(p_items) AS cart(value)
              WHERE cart.value->>'id' IS NOT NULL
            )
        )$new$;
  IF position(v_old IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Could not scope automatic pack offer scan to cart products';
  END IF;
  v_definition := replace(v_definition, v_old, v_new);
  EXECUTE v_definition;

  v_definition := pg_get_functiondef('public.offers_discount(uuid[],numeric[],boolean)'::regprocedure);
  v_definition := replace(v_definition, E'\r\n', E'\n');

  v_old := $old$    where kind = 'buy_x_get_1'
      and active$old$;
  v_new := $new$    where kind = 'buy_x_get_1'
      and active
      and exists (
        select 1
        from public.offer_items as scoped_item
        where scoped_item.offer_id = offers.id
          and scoped_item.product_id = any (u_id)
      )$new$;
  IF position(v_old IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Could not scope buy_x_get_1 offer scan to cart products';
  END IF;
  v_definition := replace(v_definition, v_old, v_new);

  v_old := $old$    where kind = 'variant_discount'
      and active$old$;
  v_new := $new$    where kind = 'variant_discount'
      and active
      and exists (
        select 1
        from public.offer_items as scoped_item
        where scoped_item.offer_id = offers.id
          and scoped_item.product_id = any (u_id)
      )$new$;
  IF position(v_old IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Could not scope variant_discount offer scan to cart products';
  END IF;
  v_definition := replace(v_definition, v_old, v_new);
  EXECUTE v_definition;
END;
$offer_scope$;

-- Make explicit pack locks deterministic across concurrent checkouts.
-- place_order2 currently processes legacy pack selections in cart order. Two
-- carts containing the same packs in opposite order could otherwise deadlock.
-- Patch the existing function body without duplicating its pricing/business logic.
DO $checkout_lock_order$
DECLARE
  v_definition text;
  v_old text := '  FOR it IN SELECT jsonb_array_elements(p_items)
  LOOP';
  v_new text := $replacement$
  -- Acquire all explicitly selected pack rows in UUID order before the cart loop.
  FOR ofr IN
    SELECT *
    FROM offers
    WHERE id IN (
      -- Explicit pack selections are locked even if they become inactive
      -- between cart display and checkout validation.
      SELECT DISTINCT (entry.value->>'offer_id')::uuid
      FROM jsonb_array_elements(p_items) AS entry(value)
      WHERE entry.value->>'offer_id' IS NOT NULL

      UNION

      -- Lock only automatic offers that can match a product in this cart.
      -- This preserves one global UUID order without serializing unrelated
      -- checkouts behind every active offer in the catalogue.
      SELECT candidate.id
      FROM public.offers AS candidate
      WHERE candidate.active
        AND candidate.kind IN ('pack', 'buy_x_get_1', 'variant_discount')
        AND (candidate.starts_at IS NULL OR candidate.starts_at <= pg_catalog.now())
        AND (candidate.ends_at IS NULL OR candidate.ends_at > pg_catalog.now())
        AND EXISTS (
          SELECT 1
          FROM public.offer_items AS oi
          WHERE oi.offer_id = candidate.id
            AND oi.product_id IN (
              SELECT DISTINCT (cart.value->>'id')::uuid
              FROM pg_catalog.jsonb_array_elements(p_items) AS cart(value)
              WHERE cart.value->>'id' IS NOT NULL
            )
        )
    )
    ORDER BY id
    FOR UPDATE
  LOOP
    NULL;
  END LOOP;

  FOR it IN SELECT jsonb_array_elements(p_items)
  LOOP
$replacement$;
BEGIN
  v_definition := pg_get_functiondef('public.place_order2(jsonb,jsonb,text)'::regprocedure);
  -- pg_get_functiondef may preserve CRLF from the stored function body.
  -- Normalize before matching the stable loop fragment.
  v_definition := replace(v_definition, E'\r\n', E'\n');
  IF position(v_old IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Checkout lock-order patch could not find the expected place_order2 loop';
  END IF;
  v_definition := replace(v_definition, v_old, v_new);
  EXECUTE v_definition;
END;
$checkout_lock_order$;

-- Lock all products in UUID order before applying a multi-product stock change.
-- This serializes concurrent checkouts and avoids opposite-order product locks.
CREATE OR REPLACE FUNCTION public.apply_stock(p_items jsonb, p_sign integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  it jsonb;
  p public.products;
  q integer;
  hasv boolean;
  vstock integer;
  nv jsonb;
  total_stock integer;
  new_stock integer;
BEGIN
  IF p_sign IS NULL OR p_sign NOT IN (-1, 1) THEN
    RAISE EXCEPTION 'Invalid stock movement';
  END IF;

  PERFORM p.id
  FROM public.products AS p
  JOIN (
    SELECT DISTINCT (entry.value->>'id')::uuid AS id
    FROM pg_catalog.jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) AS entry(value)
    WHERE coalesce((entry.value->>'preorder')::boolean, false) = false
  ) AS requested ON requested.id = p.id
  ORDER BY p.id
  FOR UPDATE OF p;

  FOR it IN
    SELECT value
    FROM pg_catalog.jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  LOOP
    IF coalesce((it->>'preorder')::boolean, false) THEN
      CONTINUE;
    END IF;

    q := (it->>'qty')::integer;
    IF q IS NULL OR q < 1 THEN
      RAISE EXCEPTION 'Quantité de stock invalide';
    END IF;

    SELECT * INTO p
    FROM public.products
    WHERE id = (it->>'id')::uuid
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produit introuvable lors du mouvement de stock';
    END IF;

    hasv := pg_catalog.jsonb_typeof(p.variants) = 'array'
      AND pg_catalog.jsonb_array_length(p.variants) > 0
      AND pg_catalog.jsonb_typeof(p.variants->0) = 'object';

    IF hasv THEN
      vstock := NULL;
      SELECT coalesce((v->>'stock')::integer, 0) INTO vstock
      FROM pg_catalog.jsonb_array_elements(p.variants) AS variants(v)
      WHERE v->>'name' = it->>'variant'
      LIMIT 1;

      IF vstock IS NULL THEN
        RAISE EXCEPTION 'Variante introuvable lors du mouvement de stock : %', coalesce(it->>'variant', '');
      END IF;
      IF p_sign < 0 AND vstock < q THEN
        RAISE EXCEPTION 'Stock insuffisant : % (%)', p.name, coalesce(it->>'variant', '');
      END IF;

      SELECT pg_catalog.jsonb_agg(
        CASE
          WHEN v->>'name' = it->>'variant'
          THEN pg_catalog.jsonb_set(
            v, '{stock}',
            pg_catalog.to_jsonb(coalesce((v->>'stock')::integer, 0) + p_sign * q)
          )
          ELSE v
        END
        ORDER BY ord
      )
      INTO nv
      FROM pg_catalog.jsonb_array_elements(p.variants)
        WITH ORDINALITY AS variants(v, ord);

      SELECT coalesce(sum(coalesce((v->>'stock')::integer, 0))
        FILTER (WHERE coalesce(v->>'status', 'available') IN ('available', 'last')), 0)
      INTO total_stock
      FROM pg_catalog.jsonb_array_elements(nv) AS variants(v);

      new_stock := total_stock;
      UPDATE public.products SET variants = nv, stock = total_stock WHERE id = p.id;
    ELSE
      new_stock := coalesce(p.stock, 0) + p_sign * q;
      IF p_sign < 0 AND new_stock < 0 THEN
        RAISE EXCEPTION 'Stock insuffisant : %', p.name;
      END IF;
      UPDATE public.products SET stock = new_stock WHERE id = p.id;
    END IF;

    UPDATE public.products
    SET sold = greatest(coalesce(sold, 0) - p_sign * q, 0),
        availability = CASE
          WHEN availability IN ('available', 'last', 'soldout') THEN
            CASE
              WHEN new_stock <= 0 THEN 'soldout'::public.avail
              WHEN new_stock <= 3 THEN 'last'::public.avail
              ELSE 'available'::public.avail
            END
          ELSE availability
        END
    WHERE id = p.id;
  END LOOP;
END;
$function$;

-- Acquire offer-row locks before product-row locks on every cancellation path.
-- Checkout reserves offer quotas before the pending-order trigger locks products;
-- matching that order prevents a checkout/cancellation lock inversion.
CREATE OR REPLACE FUNCTION public.lock_order_offer_quota(p_applied jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  item jsonb;
  offer_id uuid;
BEGIN
  -- Cancellation and reactivation always lock the full offer set in UUID order.
  -- This prevents two order lifecycles from acquiring shared offer rows in
  -- opposite offers_applied/cart order.
  IF pg_catalog.jsonb_typeof(p_applied) <> 'array' THEN
    RETURN;
  END IF;

  FOR offer_id IN
    SELECT DISTINCT (entry.value->>'offer_id')::uuid
    FROM pg_catalog.jsonb_array_elements(p_applied) AS entry(value)
    WHERE entry.value->>'offer_id' IS NOT NULL
    ORDER BY (entry.value->>'offer_id')::uuid
  LOOP
    PERFORM 1
    FROM public.offers
    WHERE id = offer_id
    FOR UPDATE;
  END LOOP;
END;
$function$;

REVOKE ALL ON FUNCTION public.lock_order_offer_quota(jsonb) FROM PUBLIC, anon, authenticated;

-- Re-claim the quota recorded on an order when an admin reactivates it.
-- The existing orders_offers_release trigger remains the single release path.
CREATE OR REPLACE FUNCTION public.reserve_order_offer_quota(p_applied jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  item jsonb;
  offer_id uuid;
  units integer;
  changed_id uuid;
  normalized jsonb := CASE
    WHEN pg_catalog.jsonb_typeof(p_applied) = 'array' THEN p_applied
    ELSE '[]'::jsonb
  END;
BEGIN
  PERFORM o.id
  FROM public.offers AS o
  JOIN (
    SELECT DISTINCT (entry.value->>'offer_id')::uuid AS id
    FROM pg_catalog.jsonb_array_elements(normalized) AS entry(value)
    WHERE coalesce((entry.value->>'units')::integer, 0) > 0
  ) AS applied ON applied.id = o.id
  ORDER BY o.id
  FOR UPDATE OF o;

  FOR item IN
    SELECT value
    FROM pg_catalog.jsonb_array_elements(normalized) AS entry(value)
    ORDER BY (value->>'offer_id')::uuid
  LOOP
    offer_id := (item->>'offer_id')::uuid;
    units := coalesce((item->>'units')::integer, 0);
    IF units < 1 THEN
      CONTINUE;
    END IF;

    UPDATE public.offers
    SET sold = coalesce(sold, 0) + units
    WHERE id = offer_id
      AND (stock IS NULL OR stock - coalesce(sold, 0) >= units)
    RETURNING id INTO changed_id;

    IF changed_id IS NULL THEN
      RAISE EXCEPTION 'Quota de l’offre insuffisant ou offre supprimée : %', offer_id;
    END IF;
    changed_id := NULL;
  END LOOP;
END;
$function$;

REVOKE ALL ON FUNCTION public.reserve_order_offer_quota(jsonb) FROM PUBLIC, anon, authenticated;

-- Every new pending order reserves products in the same transaction as the
-- order insert. Any stock error rolls back the order, promo usage, and offer use.
CREATE OR REPLACE FUNCTION public.reserve_pending_order_inventory()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF NEW.status = 'pending' AND NOT coalesce(NEW.stock_deducted, false) THEN
    PERFORM public.apply_stock(NEW.items, -1);
    NEW.stock_deducted := true;
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.reserve_pending_order_inventory() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS orders_reserve_inventory_before_insert ON public.orders;
CREATE TRIGGER orders_reserve_inventory_before_insert
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.reserve_pending_order_inventory();

-- A cancelled order released both product stock and its applied offer quota.
-- Reclaim both before any transition out of cancelled; all work rolls back if
-- either resource is no longer available.
CREATE OR REPLACE FUNCTION public.set_order_status(p_id uuid, p_status text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  o public.orders;
  ded boolean;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'Statut invalide';
  END IF;

  SELECT * INTO o
  FROM public.orders
  WHERE id = p_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Commande introuvable';
  END IF;
  IF o.status = p_status THEN
    RETURN pg_catalog.row_to_json(o);
  END IF;

  ded := o.stock_deducted;

  IF p_status = 'cancelled' THEN
    -- Match checkout/reactivation lock order: offers first, then products.
    PERFORM public.lock_order_offer_quota(o.offers_applied);
    IF ded THEN
      PERFORM public.apply_stock(o.items, 1);
      ded := false;
    END IF;
  ELSIF o.status = 'cancelled' THEN
    -- Lock offers in the same global order used by checkout before reclaiming
    -- the order's specific quota, then reserve product stock.
    PERFORM public.lock_order_offer_quota(o.offers_applied);
    PERFORM public.reserve_order_offer_quota(o.offers_applied);
    PERFORM public.apply_stock(o.items, -1);
    ded := true;
  ELSIF p_status IN ('confirmed', 'preparing', 'shipped', 'delivered') AND NOT ded THEN
    -- Existing pending orders created before this migration still reserve stock
    -- when they first enter a fulfillment status.
    PERFORM public.apply_stock(o.items, -1);
    ded := true;
  END IF;

  UPDATE public.orders
  SET status = p_status,
      stock_deducted = ded,
      status_history = coalesce(status_history, '[]'::jsonb)
        || pg_catalog.jsonb_build_array(
          pg_catalog.jsonb_build_object('status', p_status, 'at', pg_catalog.now())
        )
  WHERE id = p_id
  RETURNING * INTO o;

  RETURN row_to_json(o);
END;
$function$;

-- Customer cancellation must use the same offer-then-product lock order as
-- checkout. The existing AFTER UPDATE trigger remains the only quota-release path.
CREATE OR REPLACE FUNCTION public.cancel_order(p_number integer, p_phone text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  o public.orders%ROWTYPE;
  digits text := pg_catalog.regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
BEGIN
  SELECT * INTO o
  FROM public.orders
  WHERE number = p_number
  FOR UPDATE;

  IF NOT FOUND
     OR pg_catalog.length(digits) < 6
     OR pg_catalog.right(pg_catalog.regexp_replace(o.phone, '[^0-9]', '', 'g'), 9)
        <> pg_catalog.right(digits, 9) THEN
    RAISE EXCEPTION 'Commande introuvable';
  END IF;

  IF o.status NOT IN ('pending', 'confirmed', 'preparing') THEN
    RAISE EXCEPTION 'Cette commande ne peut plus être annulée';
  END IF;

  -- offers_release() runs after the status update; lock those rows before stock.
  PERFORM public.lock_order_offer_quota(o.offers_applied);

  IF o.stock_deducted THEN
    PERFORM public.apply_stock(o.items, 1);
  END IF;

  UPDATE public.orders
  SET status = 'cancelled',
      stock_deducted = false,
      status_history = coalesce(status_history, '[]'::jsonb)
        || pg_catalog.jsonb_build_array(
          pg_catalog.jsonb_build_object(
            'status', 'cancelled', 'at', pg_catalog.now(), 'by', 'client'
          )
        )
  WHERE id = o.id;

  RETURN pg_catalog.json_build_object('ok', true);
END;
$function$;

-- Fail closed if future edits accidentally remove the atomic insert reservation.
DO $postflight$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgrelid = 'public.orders'::regclass
      AND tgname = 'orders_reserve_inventory_before_insert'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Order inventory reservation trigger was not installed';
  END IF;
END;
$postflight$;
