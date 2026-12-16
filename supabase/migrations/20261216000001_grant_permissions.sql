-- ========================================================
-- ARUBEKEE COLLECTION - ROLE PERMISSIONS & RLS HARDENING
-- Fixes "42501: permission denied for table ..." on newly
-- provisioned Supabase projects using service_role/secret keys.
-- ========================================================

-- 1. Ensure API roles can use the public schema
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- 2. Grant full privileges on all existing tables, sequences, and functions to service_role
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO postgres, service_role;

-- 3. Grant default privileges so any future tables/functions also work
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, service_role;

-- 4. Public read-only access for catalog tables (filtered by existing RLS policies)
GRANT SELECT ON TABLE
  categories,
  subcategories,
  collections,
  products,
  product_collections,
  product_images,
  product_variants,
  delivery_zones,
  store_settings
TO anon, authenticated;

-- 5. Enable RLS on remaining internal tables so anon key cannot read private data
-- (service_role automatically bypasses RLS)
ALTER TABLE product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'product_collections'
      AND policyname = 'Public can view product collections'
  ) THEN
    CREATE POLICY "Public can view product collections"
      ON product_collections FOR SELECT USING (TRUE);
  END IF;
END $$;
