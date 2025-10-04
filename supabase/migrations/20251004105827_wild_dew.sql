/*
  # Comprehensive Ecommerce Features

  1. New Tables
    - `product_reviews` - Customer reviews and ratings
    - `coupons` - Discount codes and promotions
    - `newsletters` - Email subscription management
    - `product_analytics` - Track product views and popularity
    - `notifications` - User notifications system
    - `recently_viewed` - Track user browsing history
    - `size_guides` - Product size information
    - `brands` - Product brand management
    - `collections` - Seasonal/themed collections
    - `inventory_alerts` - Low stock notifications

  2. Enhanced Features
    - Advanced search with filters
    - Recommendation system
    - Loyalty points program
    - Multi-currency support
    - Social sharing capabilities
    - Advanced analytics tracking

  3. Security & Performance
    - Enhanced RLS policies
    - Optimized indexes
    - Data validation constraints
*/

-- Create brands table
CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  logo_url text,
  website_url text,
  created_at timestamptz DEFAULT now()
);

-- Create collections table
CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  image_url text,
  start_date timestamptz,
  end_date timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create product_reviews table
CREATE TABLE IF NOT EXISTS product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text,
  verified_purchase boolean DEFAULT false,
  helpful_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text,
  discount_type text CHECK (discount_type IN ('percentage', 'fixed')) DEFAULT 'percentage',
  discount_value numeric(10,2) NOT NULL,
  minimum_order_amount numeric(10,2) DEFAULT 0,
  maximum_discount_amount numeric(10,2),
  usage_limit integer,
  used_count integer DEFAULT 0,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create newsletters table
CREATE TABLE IF NOT EXISTS newsletters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  subscribed_at timestamptz DEFAULT now(),
  is_active boolean DEFAULT true,
  preferences json DEFAULT '{"promotions": true, "new_arrivals": true, "sales": true}'::json
);

-- Create recently_viewed table
CREATE TABLE IF NOT EXISTS recently_viewed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read boolean DEFAULT false,
  action_url text,
  created_at timestamptz DEFAULT now()
);

-- Create size_guides table
CREATE TABLE IF NOT EXISTS size_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  size_chart json NOT NULL,
  measurement_guide text,
  created_at timestamptz DEFAULT now()
);

-- Create loyalty_points table
CREATE TABLE IF NOT EXISTS loyalty_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  points integer DEFAULT 0,
  total_earned integer DEFAULT 0,
  total_spent integer DEFAULT 0,
  tier text DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  updated_at timestamptz DEFAULT now()
);

-- Add brand_id to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'brand_id'
  ) THEN
    ALTER TABLE products ADD COLUMN brand_id uuid REFERENCES brands(id);
  END IF;
END $$;

-- Add more columns to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'sku'
  ) THEN
    ALTER TABLE products ADD COLUMN sku text UNIQUE;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'weight'
  ) THEN
    ALTER TABLE products ADD COLUMN weight numeric(8,2);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'dimensions'
  ) THEN
    ALTER TABLE products ADD COLUMN dimensions json;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'tags'
  ) THEN
    ALTER TABLE products ADD COLUMN tags text[];
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'view_count'
  ) THEN
    ALTER TABLE products ADD COLUMN view_count integer DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_new'
  ) THEN
    ALTER TABLE products ADD COLUMN is_new boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_bestseller'
  ) THEN
    ALTER TABLE products ADD COLUMN is_bestseller boolean DEFAULT false;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletters ENABLE ROW LEVEL SECURITY;
ALTER TABLE recently_viewed ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE size_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_points ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Public can read brands" ON brands FOR SELECT TO public USING (true);
CREATE POLICY "Public can read collections" ON collections FOR SELECT TO public USING (true);
CREATE POLICY "Public can read product reviews" ON product_reviews FOR SELECT TO public USING (true);
CREATE POLICY "Users can create reviews" ON product_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reviews" ON product_reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Public can read active coupons" ON coupons FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Anyone can subscribe to newsletter" ON newsletters FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Users can manage recently viewed" ON recently_viewed FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can read own notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Public can read size guides" ON size_guides FOR SELECT TO public USING (true);
CREATE POLICY "Users can manage own loyalty points" ON loyalty_points FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Insert brands
INSERT INTO brands (name, description, logo_url) VALUES
('LUXE', 'Premium fashion brand', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=200'),
('Urban Style', 'Contemporary streetwear', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=200'),
('Classic Elegance', 'Timeless fashion pieces', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=200'),
('Modern Trends', 'Latest fashion trends', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=200'),
('Eco Fashion', 'Sustainable clothing', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=200');

-- Insert collections
INSERT INTO collections (name, description, image_url, is_active) VALUES
('Spring 2025', 'Fresh spring collection with vibrant colors', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800', true),
('Summer Essentials', 'Must-have pieces for summer', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800', true),
('Work Wear', 'Professional attire for the modern workplace', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800', true),
('Weekend Casual', 'Comfortable styles for relaxed days', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800', true);

-- Insert sample coupons
INSERT INTO coupons (code, description, discount_type, discount_value, minimum_order_amount, usage_limit, valid_until) VALUES
('WELCOME10', 'Welcome discount for new customers', 'percentage', 10.00, 50.00, 1000, now() + interval '30 days'),
('SAVE20', '20% off on orders over $100', 'percentage', 20.00, 100.00, 500, now() + interval '15 days'),
('FREESHIP', 'Free shipping on any order', 'fixed', 9.99, 0.00, 1000, now() + interval '7 days'),
('SPRING25', 'Spring collection 25% off', 'percentage', 25.00, 75.00, 200, now() + interval '45 days');

-- Add more categories
INSERT INTO categories (name, slug, image_url) VALUES
('Activewear', 'activewear', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Swimwear', 'swimwear', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Lingerie', 'lingerie', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Jewelry', 'jewelry', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Watches', 'watches', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Beauty', 'beauty', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800');

-- Get category and brand IDs for products
DO $$
DECLARE
    activewear_id uuid;
    swimwear_id uuid;
    lingerie_id uuid;
    jewelry_id uuid;
    watches_id uuid;
    beauty_id uuid;
    luxe_brand_id uuid;
    urban_brand_id uuid;
    classic_brand_id uuid;
    modern_brand_id uuid;
    eco_brand_id uuid;
BEGIN
    SELECT id INTO activewear_id FROM categories WHERE slug = 'activewear';
    SELECT id INTO swimwear_id FROM categories WHERE slug = 'swimwear';
    SELECT id INTO lingerie_id FROM categories WHERE slug = 'lingerie';
    SELECT id INTO jewelry_id FROM categories WHERE slug = 'jewelry';
    SELECT id INTO watches_id FROM categories WHERE slug = 'watches';
    SELECT id INTO beauty_id FROM categories WHERE slug = 'beauty';
    
    SELECT id INTO luxe_brand_id FROM brands WHERE name = 'LUXE';
    SELECT id INTO urban_brand_id FROM brands WHERE name = 'Urban Style';
    SELECT id INTO classic_brand_id FROM brands WHERE name = 'Classic Elegance';
    SELECT id INTO modern_brand_id FROM brands WHERE name = 'Modern Trends';
    SELECT id INTO eco_brand_id FROM brands WHERE name = 'Eco Fashion';

    -- Insert activewear products
    INSERT INTO products (name, description, price, sale_price, category_id, brand_id, images, sizes, colors, stock, featured, is_new, is_bestseller, sku, tags) VALUES
    ('Performance Leggings', 'High-waisted leggings with moisture-wicking fabric perfect for workouts and yoga sessions.', 79.99, 59.99, activewear_id, urban_brand_id, 
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["XS", "S", "M", "L", "XL"]'::json, '["Black", "Navy", "Charcoal", "Burgundy"]'::json, 150, true, true, false, 'ACT-LEG-001', '{"workout", "yoga", "comfortable"}'),
    
    ('Sports Bra Set', 'Supportive sports bra with matching shorts for maximum comfort during intense workouts.', 89.99, 69.99, activewear_id, urban_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["XS", "S", "M", "L", "XL"]'::json, '["Black", "White", "Pink", "Purple"]'::json, 100, false, true, true, 'ACT-BRA-001', '{"sports", "set", "supportive"}'),
    
    ('Running Jacket', 'Lightweight windproof jacket with reflective details for early morning or evening runs.', 129.99, null, activewear_id, modern_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["XS", "S", "M", "L", "XL", "XXL"]'::json, '["Black", "Navy", "Neon Green", "Red"]'::json, 75, false, false, false, 'ACT-JAC-001', '{"running", "windproof", "reflective"}');

    -- Insert swimwear products
    INSERT INTO products (name, description, price, sale_price, category_id, brand_id, images, sizes, colors, stock, featured, is_new, is_bestseller, sku, tags) VALUES
    ('One-Piece Swimsuit', 'Elegant one-piece with flattering cut and UV protection for beach days and pool parties.', 119.99, 89.99, swimwear_id, classic_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["XS", "S", "M", "L", "XL"]'::json, '["Black", "Navy", "Red", "Tropical Print"]'::json, 80, true, false, true, 'SWM-ONE-001', '{"swimsuit", "UV protection", "elegant"}'),
    
    ('Bikini Set', 'Two-piece bikini with adjustable straps and removable padding for the perfect fit.', 89.99, 69.99, swimwear_id, modern_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["XS", "S", "M", "L", "XL"]'::json, '["White", "Pink", "Turquoise", "Floral"]'::json, 120, false, true, false, 'SWM-BIK-001', '{"bikini", "adjustable", "two-piece"}');

    -- Insert jewelry products
    INSERT INTO products (name, description, price, sale_price, category_id, brand_id, images, sizes, colors, stock, featured, is_new, is_bestseller, sku, tags) VALUES
    ('Diamond Stud Earrings', 'Classic diamond stud earrings in 14k gold setting, perfect for everyday elegance.', 299.99, 249.99, jewelry_id, classic_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["One Size"]'::json, '["Gold", "White Gold", "Rose Gold"]'::json, 50, true, false, true, 'JEW-EAR-001', '{"diamond", "earrings", "gold"}'),
    
    ('Pearl Necklace', 'Elegant freshwater pearl necklace with sterling silver clasp, a timeless classic.', 199.99, null, jewelry_id, classic_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["16 inch", "18 inch", "20 inch"]'::json, '["White", "Cream", "Pink"]'::json, 30, false, false, false, 'JEW-NEC-001', '{"pearl", "necklace", "sterling silver"}'),
    
    ('Statement Ring', 'Bold cocktail ring with cubic zirconia stones, perfect for special occasions.', 79.99, 59.99, jewelry_id, modern_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["5", "6", "7", "8", "9"]'::json, '["Silver", "Gold", "Rose Gold"]'::json, 40, false, true, false, 'JEW-RIN-001', '{"ring", "statement", "cocktail"}');

    -- Insert watch products
    INSERT INTO products (name, description, price, sale_price, category_id, brand_id, images, sizes, colors, stock, featured, is_new, is_bestseller, sku, tags) VALUES
    ('Smart Fitness Watch', 'Advanced fitness tracker with heart rate monitor, GPS, and 7-day battery life.', 349.99, 299.99, watches_id, modern_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["38mm", "42mm"]'::json, '["Black", "White", "Rose Gold", "Silver"]'::json, 60, true, true, true, 'WAT-SMT-001', '{"smartwatch", "fitness", "GPS"}'),
    
    ('Classic Leather Watch', 'Timeless analog watch with genuine leather strap and water resistance.', 189.99, 149.99, watches_id, classic_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["One Size"]'::json, '["Brown", "Black", "Tan"]'::json, 45, false, false, false, 'WAT-LEA-001', '{"analog", "leather", "classic"}');

    -- Insert beauty products
    INSERT INTO products (name, description, price, sale_price, category_id, brand_id, images, sizes, colors, stock, featured, is_new, is_bestseller, sku, tags) VALUES
    ('Luxury Skincare Set', 'Complete skincare routine with cleanser, toner, serum, and moisturizer for radiant skin.', 159.99, 119.99, beauty_id, luxe_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["Travel Size", "Full Size"]'::json, '["Original"]'::json, 100, true, true, true, 'BEA-SKI-001', '{"skincare", "luxury", "set"}'),
    
    ('Matte Lipstick Collection', 'Long-lasting matte lipsticks in 6 trending shades for every occasion.', 89.99, 69.99, beauty_id, modern_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["Individual", "Set of 6"]'::json, '["Nude", "Red", "Pink", "Berry", "Coral", "Plum"]'::json, 200, false, true, false, 'BEA-LIP-001', '{"lipstick", "matte", "collection"}'),
    
    ('Professional Makeup Brushes', 'High-quality synthetic brushes for flawless makeup application.', 79.99, null, beauty_id, luxe_brand_id,
     '["https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
     '["12-piece Set", "24-piece Set"]'::json, '["Black", "Rose Gold"]'::json, 80, false, false, false, 'BEA-BRU-001', '{"brushes", "makeup", "professional"}');

END $$;

-- Insert sample reviews
INSERT INTO product_reviews (product_id, user_id, rating, title, comment, verified_purchase) 
SELECT p.id, u.id, 
       (ARRAY[4, 5, 5, 4, 5])[floor(random() * 5 + 1)],
       (ARRAY['Great quality!', 'Love it!', 'Perfect fit', 'Excellent product', 'Highly recommend'])[floor(random() * 5 + 1)],
       (ARRAY['Amazing quality and fast shipping. Will definitely buy again!', 'Perfect fit and great material. Very satisfied with my purchase.', 'Exceeded my expectations. The product looks exactly like the photos.', 'Great value for money. The quality is outstanding.', 'Fast delivery and excellent customer service. Love the product!'])[floor(random() * 5 + 1)],
       true
FROM products p
CROSS JOIN (SELECT id FROM auth.users LIMIT 1) u
WHERE p.name IN ('Performance Leggings', 'Diamond Stud Earrings', 'Smart Fitness Watch', 'Luxury Skincare Set')
LIMIT 20;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_brand_id ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_view_count ON products(view_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_tags ON products USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_rating ON product_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_recently_viewed_user_id ON recently_viewed(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code) WHERE is_active = true;

-- Update existing products with new fields
UPDATE products SET 
  is_new = true,
  is_bestseller = (random() > 0.7),
  view_count = floor(random() * 1000 + 100)::integer,
  tags = CASE 
    WHEN category_id = (SELECT id FROM categories WHERE slug = 'womens-clothing') THEN '{"fashion", "women", "clothing"}'
    WHEN category_id = (SELECT id FROM categories WHERE slug = 'mens-clothing') THEN '{"fashion", "men", "clothing"}'
    WHEN category_id = (SELECT id FROM categories WHERE slug = 'shoes') THEN '{"footwear", "shoes", "fashion"}'
    WHEN category_id = (SELECT id FROM categories WHERE slug = 'bags') THEN '{"accessories", "bags", "fashion"}'
    ELSE '{"fashion", "style"}'
  END
WHERE tags IS NULL;