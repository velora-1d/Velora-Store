CREATE TABLE IF NOT EXISTS carts (
  id VARCHAR(191) PRIMARY KEY,
  user_id VARCHAR(191) REFERENCES users(id) ON DELETE CASCADE,
  guest_token VARCHAR(191) UNIQUE,
  status VARCHAR(191) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CHECKED_OUT', 'EXPIRED')),
  provider_cart_id VARCHAR(191),
  provider_cart_url VARCHAR(191),
  provider_expires_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (user_id IS NOT NULL OR guest_token IS NOT NULL)
);

CREATE INDEX carts_open_user_idx ON carts(user_id, status);
CREATE INDEX carts_open_guest_idx ON carts(guest_token, status);

CREATE TABLE IF NOT EXISTS cart_items (
  id VARCHAR(191) PRIMARY KEY,
  cart_id VARCHAR(191) NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id VARCHAR(191) NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 20),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (cart_id, product_id)
);

CREATE INDEX IF NOT EXISTS cart_items_cart_idx ON cart_items(cart_id);
