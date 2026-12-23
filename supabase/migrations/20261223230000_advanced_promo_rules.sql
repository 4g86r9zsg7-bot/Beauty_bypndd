-- Advanced promo rules: minimum eligible subtotal, first-order-only and excluded products.
-- Exclusions are applied inside the server-side calculator used by both cart checks
-- and final order creation, so client-side changes cannot bypass them.

ALTER TABLE public.promo_codes
  ADD COLUMN IF NOT EXISTS min_subtotal numeric,
  ADD COLUMN IF NOT EXISTS first_order_only boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS excluded_product_ids uuid[] NOT NULL DEFAULT '{}'::uuid[];

ALTER TABLE public.promo_codes
  DROP CONSTRAINT IF EXISTS promo_codes_min_subtotal_nonnegative,
  ADD CONSTRAINT promo_codes_min_subtotal_nonnegative
    CHECK (min_subtotal IS NULL OR min_subtotal >= 0);

GRANT SELECT (min_subtotal, first_order_only, excluded_product_ids)
  ON TABLE public.promo_codes TO anon;

CREATE OR REPLACE FUNCTION public.promo_calc_target(
  p_code text,
  p_sub numeric,
  p_phone text,
  p_items jsonb
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  c public.promo_codes;
  k text;
  phone_digits text;
  eligible numeric := 0;
  disc numeric := 0;
BEGIN
  SELECT * INTO c
  FROM public.promo_codes
  WHERE code = upper(trim(coalesce(p_code, '')));

  IF NOT FOUND OR NOT c.active THEN
    RETURN json_build_object('ok', false, 'message', 'Code promo invalide');
  END IF;

  IF c.starts_at IS NOT NULL AND now() < c.starts_at THEN
    RETURN json_build_object('ok', false, 'message', 'Ce code n''est pas encore valable');
  END IF;

  IF c.expires_at IS NOT NULL AND now() > c.expires_at THEN
    RETURN json_build_object('ok', false, 'message', 'Ce code promo a expiré');
  END IF;

  IF c.max_uses IS NOT NULL AND c.uses >= c.max_uses THEN
    RETURN json_build_object('ok', false, 'message', 'Ce code a atteint son nombre maximal d''utilisations');
  END IF;

  phone_digits := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  IF length(phone_digits) NOT BETWEEN 8 AND 15 THEN
    RETURN json_build_object('ok', false, 'message', 'Numéro de téléphone invalide pour ce code promo');
  END IF;
  k := right(phone_digits, 9);

  IF EXISTS (
    SELECT 1
    FROM public.promo_uses
    WHERE code = c.code AND phone_key = k
  ) THEN
    RETURN json_build_object('ok', false, 'message', 'Vous avez déjà utilisé ce code');
  END IF;

  IF c.first_order_only IS TRUE AND EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE right(regexp_replace(coalesce(o.phone, ''), '[^0-9]', '', 'g'), 9) = k
      AND o.status <> 'cancelled'
  ) THEN
    RETURN json_build_object('ok', false, 'message', 'Ce code est réservé aux clientes qui passent leur première commande');
  END IF;

  SELECT coalesce(sum(
    coalesce(
      CASE
        WHEN jsonb_typeof(p.variants) = 'array'
          AND jsonb_array_length(p.variants) > 0
          AND jsonb_typeof(p.variants->0) = 'object'
        THEN nullif(v.variant->>'price', '')::numeric
        ELSE NULL
      END,
      p.price
    ) * greatest(coalesce(nullif(item.line->>'qty', '')::integer, 0), 0)
  ), 0)
  INTO eligible
  FROM jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) AS item(line)
  JOIN public.products p
    ON p.id = (item.line->>'id')::uuid
  LEFT JOIN LATERAL (
    SELECT v AS variant
    FROM jsonb_array_elements(
      CASE WHEN jsonb_typeof(p.variants) = 'array' THEN p.variants ELSE '[]'::jsonb END
    ) v
    WHERE v->>'name' = item.line->>'variant'
    LIMIT 1
  ) v ON true
  WHERE NOT (p.id = ANY(coalesce(c.excluded_product_ids, '{}'::uuid[])))
    AND (
      c.target_type = 'all'
      OR (c.target_type = 'category' AND p.category_id = c.target_id)
      OR (c.target_type = 'brand' AND p.brand_id = c.target_id)
      OR (c.target_type = 'product' AND p.id = c.target_id)
      OR (c.target_type = 'variant' AND p.id = c.target_id AND item.line->>'variant' = c.target_variant)
    );

  IF eligible <= 0 THEN
    RETURN json_build_object('ok', false, 'message',
      CASE
        WHEN c.target_type = 'all'
          THEN 'Aucun article de votre panier n''est éligible à ce code'
        ELSE 'Ce code promo ne concerne aucun article éligible de votre panier'
      END);
  END IF;

  IF c.min_subtotal IS NOT NULL AND eligible < c.min_subtotal THEN
    RETURN json_build_object(
      'ok', false,
      'message', 'Le montant des articles éligibles doit atteindre ' || c.min_subtotal || ' DH',
      'eligible_subtotal', eligible,
      'min_subtotal', c.min_subtotal
    );
  END IF;

  disc := CASE
    WHEN c.kind = 'fixed' THEN least(coalesce(c.amount, 0), eligible)
    ELSE round(eligible * coalesce(c.percent, 0) / 100, 2)
  END;

  IF disc <= 0 THEN
    RETURN json_build_object('ok', false, 'message', 'Ce code ne peut pas s''appliquer à votre panier');
  END IF;

  RETURN json_build_object(
    'ok', true,
    'discount', disc,
    'eligible_subtotal', eligible,
    'min_subtotal', c.min_subtotal,
    'message', 'Code appliqué'
  );
END;
$function$;
