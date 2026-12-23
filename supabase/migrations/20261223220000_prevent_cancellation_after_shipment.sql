-- Prevent cancellation once any part of an order has shipped or been delivered.
-- Enforce this in the database as well as in the admin interface so stock
-- cannot be restored for goods already handed to the carrier or delivered.

CREATE OR REPLACE FUNCTION public.set_order_status(p_id uuid, p_status text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'pg_catalog', 'public'
AS $function$
DECLARE
  o public.orders;
  ded boolean;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  IF p_status NOT IN ('pending','confirmed','preparing','shipped','delivered','cancelled') THEN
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

  -- The global status is authoritative, but inspect item-level shipment data
  -- too because an order may contain separately shipped preorder/regular items.
  IF p_status = 'cancelled' AND (
    o.status IN ('shipped','delivered')
    OR EXISTS (
      SELECT 1
      FROM pg_catalog.jsonb_array_elements(
        CASE
          WHEN pg_catalog.jsonb_typeof(o.items) = 'array' THEN o.items
          ELSE '[]'::jsonb
        END
      ) AS item
      WHERE item->>'shipment_status' IN ('shipped','delivered')
    )
  ) THEN
    RAISE EXCEPTION 'Annulation impossible : au moins un colis a déjà été expédié ou livré';
  END IF;

  ded := o.stock_deducted;

  IF p_status IN ('confirmed','preparing','shipped','delivered') AND NOT ded THEN
    PERFORM public.apply_stock(o.items, -1);
    ded := TRUE;
  ELSIF p_status IN ('pending','cancelled') AND ded THEN
    PERFORM public.apply_stock(o.items, 1);
    ded := FALSE;
  END IF;

  UPDATE public.orders
  SET
    status = p_status,
    stock_deducted = ded,
    status_history = pg_catalog.coalesce(status_history, '[]'::jsonb)
      || pg_catalog.jsonb_build_array(
        pg_catalog.jsonb_build_object('status', p_status, 'at', pg_catalog.now())
      )
  WHERE id = p_id
  RETURNING * INTO o;

  RETURN pg_catalog.row_to_json(o);
END;
$function$;
