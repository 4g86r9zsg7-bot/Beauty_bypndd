-- Allow administrators to cancel orders after dispatch while protecting inventory.
-- The customer-facing cancellation flow remains unchanged.
CREATE OR REPLACE FUNCTION public.set_order_status(p_id uuid, p_status text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'pg_catalog', 'public'
AS $function$
DECLARE
  o public.orders;
  ded boolean;
  has_shipped boolean;
  has_delivered boolean;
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

  SELECT
    COALESCE(o.status = 'shipped', false) OR COALESCE(bool_or(value->>'shipment_status' = 'shipped'), false),
    COALESCE(o.status = 'delivered', false) OR COALESCE(bool_or(value->>'shipment_status' = 'delivered'), false)
  INTO has_shipped, has_delivered
  FROM pg_catalog.jsonb_array_elements(
    CASE
      WHEN pg_catalog.jsonb_typeof(o.items) = 'array' THEN o.items
      ELSE '[]'::jsonb
    END
  ) AS items(value);

  IF p_status = 'cancelled' AND has_delivered THEN
    RAISE EXCEPTION 'Annulation impossible : la commande ou un article a déjà été livré';
  END IF;

  -- A dispatched order can be cancelled by an administrator, but its stock
  -- remains deducted until the physical return is received and checked.
  IF p_status = 'pending' AND o.status = 'cancelled' AND
     COALESCE(o.status_history, '[]'::jsonb) @> '[{"status":"shipped"}]'::jsonb THEN
    RAISE EXCEPTION 'Cette commande a déjà été expédiée puis annulée. Vérifie le retour du colis avant toute remise en attente.';
  END IF;

  ded := o.stock_deducted;

  IF p_status IN ('confirmed','preparing','shipped','delivered') AND NOT ded THEN
    PERFORM public.apply_stock(o.items, -1);
    ded := TRUE;
  ELSIF p_status IN ('pending','cancelled') AND ded AND NOT (p_status = 'cancelled' AND has_shipped) THEN
    PERFORM public.apply_stock(o.items, 1);
    ded := FALSE;
  END IF;

  UPDATE public.orders
  SET
    status = p_status,
    stock_deducted = ded,
    status_history = COALESCE(status_history, '[]'::jsonb)
      || pg_catalog.jsonb_build_array(
        pg_catalog.jsonb_build_object('status', p_status, 'at', pg_catalog.now())
      )
  WHERE id = p_id
  RETURNING * INTO o;

  RETURN pg_catalog.row_to_json(o);
END;
$function$;
