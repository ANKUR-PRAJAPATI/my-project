/*
  # Add Premium E-commerce Features

  1. New Tables
    - `product_variants` - Size/color specific inventory and pricing
    - `flash_sales` - Limited time offers with countdown timers
    - `product_bundles` - Bundle deals and cross-selling
    - `gift_cards` - Digital gift card system
    - `product_questions` - Q&A system for products
    - `size_guides` - Detailed sizing information
    - `shipping_zones` - Location-based shipping rates
    - `abandoned_carts` - Cart recovery system
    - `product_recommendations` - AI-style recommendations
    - `loyalty_tiers` - VIP customer levels
    - `product_alerts` - Back-in-stock notifications
    - `social_proof` - Recent purchases display

  2. Enhanced Features
    - Advanced inventory management
    - Dynamic pricing system
    - Customer segmentation
    - Marketing automation
    - Social commerce features

  3. Security & Performance
    - Enhanced RLS policies
    - Optimized indexes
    - Data validation
*/

-- Product Variants (size/color specific inventory)
CREATE TABLE IF NOT EXISTS product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  size text,
  color text,
  sku text UNIQUE,
  price numeric(10,2),
  stock_quantity integer DEFAULT 0,
  weight numeric(8,2),
  barcode text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Flash Sales
CREATE TABLE IF NOT EXISTS flash_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  discount_percentage integer CHECK (discount_percentage > 0 AND discount_percentage <= 100),
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  max_quantity integer,
  current_quantity integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS flash_sale_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flash_sale_id uuid REFERENCES flash_sales(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  sale_price numeric(10,2) NOT NULL,
  quantity_limit integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  UNIQUE(flash_sale_id, product_id)
);

-- Product Bundles
CREATE TABLE IF NOT EXISTS product_bundles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  bundle_price numeric(10,2) NOT NULL,
  savings_amount numeric(10,2),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bundle_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid REFERENCES product_bundles(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Gift Cards
CREATE TABLE IF NOT EXISTS gift_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  amount numeric(10,2) NOT NULL,
  balance numeric(10,2) NOT NULL,
  purchaser_email text,
  recipient_email text,
  message text,
  is_active boolean DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  used_at timestamptz
);

-- Product Q&A
CREATE TABLE IF NOT EXISTS product_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  question text NOT NULL,
  answer text,
  is_public boolean DEFAULT true,
  answered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  answered_at timestamptz,
  helpful_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Size Guides
CREATE TABLE IF NOT EXISTS size_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  measurements json NOT NULL,
  size_chart json NOT NULL,
  fit_guide text,
  created_at timestamptz DEFAULT now()
);

-- Shipping Zones
CREATE TABLE IF NOT EXISTS shipping_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  countries text[] NOT NULL,
  base_rate numeric(10,2) NOT NULL,
  per_kg_rate numeric(10,2) DEFAULT 0,
  free_shipping_threshold numeric(10,2),
  estimated_days_min integer DEFAULT 3,
  estimated_days_max integer DEFAULT 7,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Abandoned Carts
CREATE TABLE IF NOT EXISTS abandoned_carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  cart_data json NOT NULL,
  total_amount numeric(10,2),
  email_sent_count integer DEFAULT 0,
  last_email_sent timestamptz,
  recovered_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Product Recommendations
CREATE TABLE IF NOT EXISTS product_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  recommended_product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  recommendation_type text CHECK (recommendation_type IN ('frequently_bought_together', 'similar_products', 'customers_also_viewed', 'trending')),
  score numeric(3,2) DEFAULT 1.0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(product_id, recommended_product_id, recommendation_type)
);

-- Loyalty Tiers
CREATE TABLE IF NOT EXISTS loyalty_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  min_points integer NOT NULL,
  discount_percentage integer DEFAULT 0,
  free_shipping boolean DEFAULT false,
  early_access boolean DEFAULT false,
  birthday_bonus integer DEFAULT 0,
  color_code text DEFAULT '#000000',
  created_at timestamptz DEFAULT now()
);

-- Product Alerts
CREATE TABLE IF NOT EXISTS product_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
  email text NOT NULL,
  is_notified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  notified_at timestamptz
);

-- Social Proof
CREATE TABLE IF NOT EXISTS social_proof (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text CHECK (type IN ('recent_purchase', 'review_count', 'visitor_count', 'low_stock')),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  message text NOT NULL,
  customer_name text,
  location text,
  timestamp timestamptz DEFAULT now(),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON product_variants(sku);
CREATE INDEX IF NOT EXISTS idx_flash_sales_active ON flash_sales(is_active, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_product_questions_product_id ON product_questions(product_id);
CREATE INDEX IF NOT EXISTS idx_product_recommendations_product_id ON product_recommendations(product_id);
CREATE INDEX IF NOT EXISTS idx_social_proof_product_id ON social_proof(product_id, is_active);

-- Enable RLS
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE flash_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE flash_sale_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundle_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE size_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE abandoned_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_proof ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public can read product variants" ON product_variants FOR SELECT TO public USING (true);
CREATE POLICY "Public can read flash sales" ON flash_sales FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Public can read flash sale products" ON flash_sale_products FOR SELECT TO public USING (true);
CREATE POLICY "Public can read product bundles" ON product_bundles FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Public can read bundle products" ON bundle_products FOR SELECT TO public USING (true);
CREATE POLICY "Public can read product questions" ON product_questions FOR SELECT TO public USING (is_public = true);
CREATE POLICY "Public can read size guides" ON size_guides FOR SELECT TO public USING (true);
CREATE POLICY "Public can read shipping zones" ON shipping_zones FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Public can read product recommendations" ON product_recommendations FOR SELECT TO public USING (true);
CREATE POLICY "Public can read loyalty tiers" ON loyalty_tiers FOR SELECT TO public USING (true);
CREATE POLICY "Public can read social proof" ON social_proof FOR SELECT TO public USING (is_active = true);

CREATE POLICY "Users can manage own gift cards" ON gift_cards FOR ALL TO authenticated USING (purchaser_email = auth.jwt() ->> 'email' OR recipient_email = auth.jwt() ->> 'email');
CREATE POLICY "Users can manage own abandoned carts" ON abandoned_carts FOR ALL TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can manage own product alerts" ON product_alerts FOR ALL TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Authenticated users can ask questions" ON product_questions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can read own questions" ON product_questions FOR SELECT TO authenticated USING (user_id = auth.uid() OR is_public = true);

-- Insert sample data
INSERT INTO loyalty_tiers (name, min_points, discount_percentage, free_shipping, early_access, birthday_bonus, color_code) VALUES
('Bronze', 0, 0, false, false, 100, '#CD7F32'),
('Silver', 1000, 5, false, false, 200, '#C0C0C0'),
('Gold', 2500, 10, true, false, 300, '#FFD700'),
('Platinum', 5000, 15, true, true, 500, '#E5E4E2'),
('Diamond', 10000, 20, true, true, 1000, '#B9F2FF');

INSERT INTO flash_sales (title, description, discount_percentage, start_time, end_time, max_quantity) VALUES
('Flash Sale: 50% Off Designer Dresses', 'Limited time offer on premium dresses', 50, now(), now() + interval '24 hours', 100),
('Weekend Special: Shoes & Accessories', 'Exclusive weekend deals', 30, now(), now() + interval '48 hours', 200),
('Midnight Sale: Everything Must Go', 'Massive clearance sale', 40, now(), now() + interval '12 hours', 500);

INSERT INTO product_bundles (name, description, bundle_price, savings_amount) VALUES
('Complete Summer Look', 'Dress + Sandals + Handbag', 149.99, 50.00),
('Professional Wardrobe', 'Blazer + Trousers + Blouse', 199.99, 75.00),
('Weekend Casual', 'Jeans + T-shirt + Sneakers', 99.99, 30.00);

INSERT INTO size_guides (category_id, name, measurements, size_chart) 
SELECT id, 'Women''s Clothing Size Guide', 
'{"bust": "Measure around the fullest part", "waist": "Measure around the narrowest part", "hips": "Measure around the fullest part"}',
'{"XS": {"bust": "32-33", "waist": "24-25", "hips": "34-35"}, "S": {"bust": "34-35", "waist": "26-27", "hips": "36-37"}, "M": {"bust": "36-37", "waist": "28-29", "hips": "38-39"}, "L": {"bust": "38-40", "waist": "30-32", "hips": "40-42"}, "XL": {"bust": "42-44", "waist": "34-36", "hips": "44-46"}}'
FROM categories WHERE name IN ('Dresses', 'Tops', 'Jackets');

INSERT INTO shipping_zones (name, countries, base_rate, per_kg_rate, free_shipping_threshold, estimated_days_min, estimated_days_max) VALUES
('Domestic', ARRAY['United States'], 9.99, 2.50, 100.00, 2, 5),
('North America', ARRAY['Canada', 'Mexico'], 19.99, 5.00, 150.00, 5, 10),
('Europe', ARRAY['United Kingdom', 'Germany', 'France', 'Italy', 'Spain'], 29.99, 8.00, 200.00, 7, 14),
('Asia Pacific', ARRAY['Australia', 'Japan', 'Singapore', 'South Korea'], 39.99, 12.00, 250.00, 10, 21);

-- Add more premium products
INSERT INTO categories (name, slug, image_url) VALUES
('Luxury', 'luxury', 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Tech Wear', 'tech-wear', 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Sustainable', 'sustainable', 'https://images.pexels.com/photos/6069112/pexels-photo-6069112.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Limited Edition', 'limited-edition', 'https://images.pexels.com/photos/1884581/pexels-photo-1884581.jpeg?auto=compress&cs=tinysrgb&w=800');

-- Insert luxury products
INSERT INTO products (name, description, price, sale_price, category_id, images, sizes, colors, stock, featured, brand_id, sku, tags, is_new, is_bestseller) 
SELECT 
  'Cashmere Luxury Coat',
  'Premium cashmere coat with silk lining. Handcrafted by master tailors using the finest materials.',
  899.99,
  699.99,
  id,
  ARRAY[
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1884581/pexels-photo-1884581.jpeg?auto=compress&cs=tinysrgb&w=800'
  ],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  ARRAY['Camel', 'Black', 'Navy'],
  15,
  true,
  (SELECT id FROM brands WHERE name = 'LUXE' LIMIT 1),
  'LUX-COAT-001',
  ARRAY['luxury', 'cashmere', 'winter', 'premium'],
  true,
  true
FROM categories WHERE slug = 'luxury';

INSERT INTO products (name, description, price, category_id, images, sizes, colors, stock, featured, brand_id, sku, tags, is_new) 
SELECT 
  'Smart Fitness Jacket',
  'High-tech jacket with built-in fitness tracking, temperature regulation, and smartphone connectivity.',
  299.99,
  id,
  ARRAY[
    'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/6551415/pexels-photo-6551415.jpeg?auto=compress&cs=tinysrgb&w=800'
  ],
  ARRAY['S', 'M', 'L', 'XL'],
  ARRAY['Black', 'Gray', 'Blue'],
  25,
  true,
  (SELECT id FROM brands WHERE name = 'TechStyle' LIMIT 1),
  'TECH-JAC-001',
  ARRAY['tech', 'smart', 'fitness', 'innovation'],
  true
FROM categories WHERE slug = 'tech-wear';

INSERT INTO products (name, description, price, category_id, images, sizes, colors, stock, featured, brand_id, sku, tags, is_bestseller) 
SELECT 
  'Eco-Friendly Organic Dress',
  'Sustainable dress made from 100% organic cotton and recycled materials. Carbon-neutral production.',
  129.99,
  id,
  ARRAY[
    'https://images.pexels.com/photos/6069112/pexels-photo-6069112.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/5698851/pexels-photo-5698851.jpeg?auto=compress&cs=tinysrgb&w=800'
  ],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  ARRAY['Natural', 'Earth Brown', 'Forest Green'],
  40,
  true,
  (SELECT id FROM brands WHERE name = 'EcoStyle' LIMIT 1),
  'ECO-DRS-001',
  ARRAY['sustainable', 'organic', 'eco-friendly', 'ethical'],
  true
FROM categories WHERE slug = 'sustainable';

-- Add social proof data
INSERT INTO social_proof (type, product_id, message, customer_name, location) 
SELECT 
  'recent_purchase',
  id,
  'just purchased this item',
  CASE (random() * 10)::int 
    WHEN 0 THEN 'Sarah M.'
    WHEN 1 THEN 'Jessica L.'
    WHEN 2 THEN 'Emma K.'
    WHEN 3 THEN 'Olivia R.'
    WHEN 4 THEN 'Sophia T.'
    WHEN 5 THEN 'Isabella G.'
    WHEN 6 THEN 'Mia H.'
    WHEN 7 THEN 'Charlotte B.'
    WHEN 8 THEN 'Amelia W.'
    ELSE 'Harper D.'
  END,
  CASE (random() * 8)::int
    WHEN 0 THEN 'New York, NY'
    WHEN 1 THEN 'Los Angeles, CA'
    WHEN 2 THEN 'Chicago, IL'
    WHEN 3 THEN 'Houston, TX'
    WHEN 4 THEN 'Phoenix, AZ'
    WHEN 5 THEN 'Philadelphia, PA'
    WHEN 6 THEN 'San Antonio, TX'
    ELSE 'San Diego, CA'
  END
FROM products 
WHERE featured = true
LIMIT 20;

-- Add product recommendations
INSERT INTO product_recommendations (product_id, recommended_product_id, recommendation_type, score)
SELECT 
  p1.id,
  p2.id,
  'frequently_bought_together',
  0.8 + (random() * 0.2)
FROM products p1
CROSS JOIN products p2
WHERE p1.id != p2.id
  AND p1.category_id != p2.category_id
  AND random() < 0.1
LIMIT 50;

-- Add product questions
INSERT INTO product_questions (product_id, user_id, question, answer, is_public, answered_at)
SELECT 
  p.id,
  (SELECT id FROM auth.users LIMIT 1),
  CASE (random() * 5)::int
    WHEN 0 THEN 'What is the material composition?'
    WHEN 1 THEN 'How does this fit? Should I size up?'
    WHEN 2 THEN 'Is this machine washable?'
    WHEN 3 THEN 'What is the return policy?'
    ELSE 'Do you have this in other colors?'
  END,
  CASE (random() * 5)::int
    WHEN 0 THEN 'This item is made from premium cotton blend with 5% elastane for comfort.'
    WHEN 1 THEN 'This fits true to size. Check our size guide for measurements.'
    WHEN 2 THEN 'Yes, machine wash cold and hang dry for best results.'
    WHEN 3 THEN 'We offer 30-day returns for unworn items with tags.'
    ELSE 'Yes, we have this available in several color options.'
  END,
  true,
  now() - interval '1 day' * (random() * 30)
FROM products p
WHERE random() < 0.3
LIMIT 25;