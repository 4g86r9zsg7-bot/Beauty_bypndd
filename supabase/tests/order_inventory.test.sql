-- Run with: supabase test db
-- Uses isolated fixtures and rolls every table change back at the end.
BEGIN;

SELECT plan(19);

INSERT INTO auth.users (
  id, aud, role, email, created_at, updated_at, is_sso_user, is_anonymous
) VALUES (
  'f0000000-0000-4000-8000-000000000003',
  'authenticated',
  'authenticated',
  'order-inventory-test@example.test',
  now(),
  now(),
  false,
  false
);
INSERT INTO public.admins (user_id)
VALUES ('f0000000-0000-4000-8000-000000000003');

INSERT INTO public.products (
  id, slug, name, price, stock, availability, active, featured, sold
) VALUES (
  'f0000000-0000-4000-8000-000000000001',
  'test-atomic-order-inventory',
  'Test inventory product',
  10,
  3,
  'available',
  true,
  false,
  0
);

INSERT INTO public.offers (
  id, kind, title, slug, pack_price, stock, sold, active
) VALUES (
  'f0000000-0000-4000-8000-000000000002',
  'pack',
  'Test inventory pack',
  'test-atomic-inventory-pack',
  10,
  2,
  1,
  true
);

-- place_order2 increments offer quota before inserting the order. Mirror that
-- behavior so cancellation is tested against a genuinely reserved pack unit.
UPDATE public.offers
SET sold = sold + 1
WHERE id = 'f0000000-0000-4000-8000-000000000002';

CREATE TEMP TABLE inventory_test_fixture (
  order_id uuid,
  order_number integer
);

WITH inserted AS (
  INSERT INTO public.orders (
    name, phone, address, city, items, subtotal, discount,
    delivery_fee, total, status, stock_deducted, offers_applied
  ) VALUES (
    'Inventory test',
    '+212600000000',
    'Test address',
    'Fès',
    jsonb_build_array(jsonb_build_object(
      'id', 'f0000000-0000-4000-8000-000000000001',
      'name', 'Test inventory product',
      'price', 10,
      'qty', 2,
      'variant', null,
      'preorder', false,
      'offer_id', 'f0000000-0000-4000-8000-000000000002'
    )),
    20, 0, 0, 20, 'pending', false,
    jsonb_build_array(jsonb_build_object(
      'offer_id', 'f0000000-0000-4000-8000-000000000002',
      'units', 1,
      'kind', 'pack'
    ))
  )
  RETURNING id, number
)
INSERT INTO inventory_test_fixture SELECT id, number FROM inserted;

SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  1,
  'pending order atomically reserves product stock'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  2,
  'checkout has already reserved the pack quota before the order insert'
);
SELECT ok(
  (SELECT stock_deducted FROM public.orders
   WHERE id = (SELECT order_id FROM inventory_test_fixture)),
  'reservation is recorded on the order'
);

SELECT throws_ok(
  $$
    INSERT INTO public.orders (
      name, phone, address, city, items, subtotal, discount,
      delivery_fee, total, status, stock_deducted
    ) VALUES (
      'Inventory oversell test',
      '+212611111111',
      'Test address',
      'Fès',
      jsonb_build_array(jsonb_build_object(
        'id', 'f0000000-0000-4000-8000-000000000001',
        'name', 'Test inventory product',
        'price', 10,
        'qty', 2,
        'preorder', false
      )),
      20, 0, 0, 20, 'pending', false
    )
  $$,
  'P0001',
  'Stock insuffisant : Test inventory product',
  'checkout cannot oversell remaining stock'
);

SELECT lives_ok(
  format(
    'SELECT public.cancel_order(%s, %L)',
    (SELECT order_number FROM inventory_test_fixture),
    '+212600000000'
  ),
  'first cancellation succeeds'
);
SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  3,
  'cancellation restores product stock once'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  1,
  'existing offer-release trigger releases only the reserved pack quota'
);

SELECT throws_ok(
  format(
    'SELECT public.cancel_order(%s, %L)',
    (SELECT order_number FROM inventory_test_fixture),
    '+212600000000'
  ),
  'P0001',
  'Cette commande ne peut plus être annulée',
  'repeated cancellation is rejected'
);
SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  3,
  'repeated cancellation cannot restore stock twice'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  1,
  'repeated cancellation cannot release offer quota twice'
);

SELECT set_config(
  'request.jwt.claim.sub',
  'f0000000-0000-4000-8000-000000000003',
  true
);
-- A full pack quota must reject reactivation without reserving product stock.
UPDATE public.offers
SET sold = 2
WHERE id = 'f0000000-0000-4000-8000-000000000002';
SELECT throws_ok(
  format(
    'SELECT public.set_order_status(%L::uuid, %L)',
    (SELECT order_id FROM inventory_test_fixture),
    'pending'
  ),
  'P0001',
  'Quota de l’offre insuffisant ou offre supprimée : f0000000-0000-4000-8000-000000000002',
  'reactivation fails when the original pack quota is no longer available'
);
SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  3,
  'failed reactivation does not reserve product stock'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  2,
  'failed reactivation does not change the full offer quota'
);
UPDATE public.offers
SET sold = 1
WHERE id = 'f0000000-0000-4000-8000-000000000002';

SELECT lives_ok(
  format(
    'SELECT public.set_order_status(%L::uuid, %L)',
    (SELECT order_id FROM inventory_test_fixture),
    'pending'
  ),
  'admin can reactivate cancelled order when resources are available'
);
SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  1,
  'reactivation reserves product stock again'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  2,
  'reactivation reclaims the offer quota'
);

SELECT lives_ok(
  format(
    'SELECT public.cancel_order(%s, %L)',
    (SELECT order_number FROM inventory_test_fixture),
    '+212600000000'
  ),
  'reactivated order can be cancelled again'
);
SELECT is(
  (SELECT stock FROM public.products WHERE id = 'f0000000-0000-4000-8000-000000000001'),
  3,
  'second lifecycle restores product stock correctly'
);
SELECT is(
  (SELECT sold FROM public.offers WHERE id = 'f0000000-0000-4000-8000-000000000002'),
  1,
  'second lifecycle releases offer quota once'
);

SELECT * FROM finish();
ROLLBACK;
