if theres changes in the database schema put in inside the schema.sql and then use this

CREATE TABLE shops (
id BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
shop_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
shop_name VARCHAR(255) NOT NULL,
slug VARCHAR(255) NOT NULL UNIQUE
CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)\*$'),  
timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Manila',
status VARCHAR(32) NOT NULL DEFAULT 'active',
CONSTRAINT shops_status_valid
CHECK (status IN ('active', 'inactive'));
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)\*$'),
-- reject insert if slug violates this rule

-- Only lowercase letters (a-z), digits (0-9), and hyphens (-) are allowed.
-- Uppercase letters are not allowed.
-- Spaces and special characters are not allowed.
-- The slug must start with a letter or digit, never a hyphen.
-- The slug must end with a letter or digit, never a hyphen.
-- Hyphens can only appear between letters or digits.
-- Two or more hyphens in a row are not allowed.
-- The slug cannot be empty, so it needs at least one letter or digit.

CREATE TABLE accounts (
id BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
account_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
shop_id UUID REFERENCES shops (shop_id) ON DELETE SET NULL, -- nullable
email VARCHAR(255) NOT NULL UNIQUE,
role VARCHAR(32) NOT NULL DEFAULT 'admin',
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE orders (
id BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
shop_id UUID NOT NULL REFERENCES shops (shop_id) ON DELETE CASCADE,
submit_code VARCHAR(64) NOT NULL,
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_files (
id BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
order_file_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
order_id UUID NOT NULL REFERENCES orders (order_id) ON DELETE CASCADE,
file_name VARCHAR(255) NOT NULL,
blob_name VARCHAR(512) NOT NULL,
mime_type VARCHAR(128),
size_bytes BIGINT CHECK (size_bytes >= 0),
done BOOLEAN NOT NULL DEFAULT FALSE,
created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE usage_daily (
shop_id UUID NOT NULL REFERENCES shops(shop_id) ON DELETE CASCADE,
day DATE NOT NULL,
orders_count INTEGER NOT NULL DEFAULT 0 CHECK (orders_count >= 0),
files_count INTEGER NOT NULL DEFAULT 0 CHECK (files_count >= 0),
bytes_uploaded BIGINT NOT NULL DEFAULT 0 CHECK (bytes_uploaded >= 0),
conversions_count INTEGER NOT NULL DEFAULT 0 CHECK (conversions_count >= 0),
files_downloaded INTEGER NOT NULL DEFAULT 0 CHECK (files_downloaded >= 0),
bytes_downloaded BIGINT NOT NULL DEFAULT 0 CHECK (bytes_downloaded >= 0),
PRIMARY KEY (shop_id, day)
);

-- Indexes on foreign keys
CREATE INDEX idx_accounts_shop_id ON accounts (shop_id);
CREATE INDEX idx_orders_shop_id ON orders (shop_id);
CREATE INDEX idx_order_files_order_id ON order_files (order_id);
