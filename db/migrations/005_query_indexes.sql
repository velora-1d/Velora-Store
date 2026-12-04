-- Indexes for the admin, account, order, and cart query paths.
-- Keep these idempotent because migrations may be replayed during deploys.
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id);
CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders(customer_email);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);
CREATE INDEX IF NOT EXISTS entitlements_user_idx ON entitlements(user_id);
