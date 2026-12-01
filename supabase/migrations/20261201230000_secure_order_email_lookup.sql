-- Return only the persisted order data for a valid one-time customer access code.
-- This RPC is intentionally callable only with the server-side Supabase secret key.
CREATE OR REPLACE FUNCTION public.get_order_email_notification(p_access_code text)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT pg_catalog.jsonb_build_object(
    'number', o.number,
    'name', o.name,
    'phone', o.phone,
    'address', o.address,
    'city', o.city,
    'items', o.items,
    'subtotal', o.subtotal,
    'discount', o.discount,
    'delivery_fee', o.delivery_fee,
    'total', o.total,
    'created_at', o.created_at
  )
  FROM public.orders AS o
  JOIN private.order_access AS oa ON oa.order_id = o.id
  WHERE oa.code_hash = extensions.digest(
    pg_catalog.convert_to(
      pg_catalog.upper(pg_catalog.btrim(p_access_code)),
      'UTF8'
    ),
    'sha256'
  )
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.get_order_email_notification(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_email_notification(text) TO service_role;
