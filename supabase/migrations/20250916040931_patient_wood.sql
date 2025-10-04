/*
  # Ecommerce Platform Database Schema

  1. New Tables
    - `categories`
      - `id` (uuid, primary key)
      - `name` (text)
      - `slug` (text, unique)
      - `image_url` (text)
      - `created_at` (timestamp)
    
    - `products`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `price` (decimal)
      - `sale_price` (decimal, nullable)
      - `category_id` (uuid, foreign key)
      - `images` (json array)
      - `sizes` (json array)
      - `colors` (json array)
      - `stock` (integer)
      - `featured` (boolean)
      - `created_at` (timestamp)
    
    - `cart_items`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `product_id` (uuid, foreign key)
      - `quantity` (integer)
      - `size` (text)
      - `color` (text)
      - `created_at` (timestamp)
    
    - `wishlist_items`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `product_id` (uuid, foreign key)
      - `created_at` (timestamp)
    
    - `orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `status` (text)
      - `total` (decimal)
      - `shipping_address` (json)
      - `created_at` (timestamp)
    
    - `order_items`
      - `id` (uuid, primary key)
      - `order_id` (uuid, foreign key)
      - `product_id` (uuid, foreign key)
      - `quantity` (integer)
      - `price` (decimal)
      - `size` (text)
      - `color` (text)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Public read access for products and categories
    - User-specific access for cart, wishlist, and orders
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price decimal(10,2) NOT NULL,
  sale_price decimal(10,2),
  category_id uuid REFERENCES categories(id),
  images json DEFAULT '[]'::json,
  sizes json DEFAULT '[]'::json,
  colors json DEFAULT '[]'::json,
  stock integer DEFAULT 0,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity integer DEFAULT 1,
  size text,
  color text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id, size, color)
);

-- Create wishlist_items table
CREATE TABLE IF NOT EXISTS wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending',
  total decimal(10,2) NOT NULL,
  shipping_address json,
  created_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  quantity integer NOT NULL,
  price decimal(10,2) NOT NULL,
  size text,
  color text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Categories policies (public read)
CREATE POLICY "Public can read categories"
  ON categories FOR SELECT
  TO public
  USING (true);

-- Products policies (public read)
CREATE POLICY "Public can read products"
  ON products FOR SELECT
  TO public
  USING (true);

-- Cart items policies
CREATE POLICY "Users can manage own cart"
  ON cart_items FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Wishlist policies
CREATE POLICY "Users can manage own wishlist"
  ON wishlist_items FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Orders policies
CREATE POLICY "Users can read own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Order items policies
CREATE POLICY "Users can read own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_id 
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create order items for own orders"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_id 
      AND orders.user_id = auth.uid()
    )
  );

-- Insert sample data
INSERT INTO categories (name, slug, image_url) VALUES
  ('Women', 'women', 'https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Men', 'men', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Accessories', 'accessories', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Shoes', 'shoes', 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800');

INSERT INTO products (name, description, price, sale_price, category_id, images, sizes, colors, stock, featured) 
SELECT 
  'Classic White Shirt',
  'Timeless white cotton shirt perfect for any occasion. Made from premium cotton with a comfortable fit.',
  89.99,
  69.99,
  c.id,
  '["https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
  '["XS", "S", "M", "L", "XL"]'::json,
  '["White", "Off-White"]'::json,
  50,
  true
FROM categories c WHERE c.slug = 'women';

INSERT INTO products (name, description, price, sale_price, category_id, images, sizes, colors, stock, featured) 
SELECT 
  'Elegant Black Dress',
  'Sophisticated black dress suitable for evening events and formal occasions.',
  159.99,
  null,
  c.id,
  '["https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
  '["XS", "S", "M", "L", "XL"]'::json,
  '["Black"]'::json,
  30,
  true
FROM categories c WHERE c.slug = 'women';

INSERT INTO products (name, description, price, sale_price, category_id, images, sizes, colors, stock, featured) 
SELECT 
  'Casual Denim Jacket',
  'Classic denim jacket with a modern fit. Perfect for layering.',
  99.99,
  79.99,
  c.id,
  '["https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
  '["S", "M", "L", "XL", "XXL"]'::json,
  '["Blue", "Black", "Light Blue"]'::json,
  40,
  false
FROM categories c WHERE c.slug = 'men';

INSERT INTO products (name, description, price, sale_price, category_id, images, sizes, colors, stock, featured) 
SELECT 
  'Premium Leather Handbag',
  'Handcrafted leather handbag with multiple compartments.',
  199.99,
  149.99,
  c.id,
  '["https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800"]'::json,
  '["One Size"]'::json,
  '["Black", "Brown", "Tan"]'::json,
  25,
  true
FROM categories c WHERE c.slug = 'accessories';