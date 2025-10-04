import React, { useState, useEffect } from 'react';
import { supabase, Product, Category } from './lib/supabase';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CategoryGrid from './components/CategoryGrid';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import ProductFilters, { FilterState } from './components/ProductFilters';
import CheckoutPage from './components/CheckoutPage';
import CouponBanner from './components/CouponBanner';
import RecentlyViewed from './components/RecentlyViewed';
import NewsletterSignup from './components/NewsletterSignup';
import FlashSale from './components/FlashSale';
import SocialProof from './components/SocialProof';
import ProductBundles from './components/ProductBundles';
import LoyaltyProgram from './components/LoyaltyProgram';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';

function App() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    category: '',
    priceRange: [0, 1000],
    sizes: [],
    colors: [],
    rating: 0,
    sortBy: 'newest',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch categories
    const { data: categoriesData } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    
    // Fetch products
    const { data: productsData } = await supabase
      .from('products')
      .select(`
        *,
        category:categories(*)
      `)
      .order('created_at', { ascending: false });

    setCategories(categoriesData || []);
    setProducts(productsData || []);
    setLoading(false);
  };

  const getFilteredProducts = () => {
    let filtered = products;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(product => product.category_id === selectedCategory);
    }
    if (filters.category) {
      filtered = filtered.filter(product => product.category_id === filters.category);
    }

    // Price filter
    filtered = filtered.filter(product => {
      const price = product.sale_price || product.price;
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    // Size filter
    if (filters.sizes.length > 0) {
      filtered = filtered.filter(product =>
        filters.sizes.some(size => product.sizes.includes(size))
      );
    }

    // Color filter
    if (filters.colors.length > 0) {
      filtered = filtered.filter(product =>
        filters.colors.some(color => product.colors.includes(color))
      );
    }

    // Rating filter
    if (filters.rating > 0) {
      filtered = filtered.filter(product => product.average_rating >= filters.rating);
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-low':
        filtered.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
        break;
      case 'rating':
        filtered.sort((a, b) => b.average_rating - a.average_rating);
        break;
      case 'popular':
        filtered.sort((a, b) => b.review_count - a.review_count);
        break;
      default: // newest
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return filtered;
  };

  const filteredProducts = getFilteredProducts();

  const featuredProducts = products.filter(product => product.featured);

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      alert('Please sign in to add items to cart');
      return;
    }

    // For quick add, use default values or first available options
    const size = product.sizes.length > 0 ? product.sizes[0] : '';
    const color = product.colors.length > 0 ? product.colors[0] : '';
    
    const { error } = await addToCart(product.id, size, color, 1);
    
    if (error) {
      console.error('Error adding to cart:', error);
      alert('Error adding item to cart');
    } else {
      alert('Item added to cart!');
    }
  };

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setFilters(prev => ({ ...prev, category: categoryId || '' }));
    // Scroll to products section
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory(null);
    // Scroll to products section
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    if (newFilters.category) {
      setSelectedCategory(newFilters.category);
    }
  };

  if (showCheckout) {
    return <CheckoutPage onBack={() => setShowCheckout(false)} />;
  }
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <CouponBanner />
      <Header 
        onCategorySelect={handleCategorySelect}
        categories={categories}
        onCheckout={() => setShowCheckout(true)}
        onSearch={handleSearch}
      />

      {/* Hero Section */}
      {!selectedCategory && !searchQuery && <HeroSection />}

      {/* Flash Sales */}
      {!selectedCategory && !searchQuery && (
        <FlashSale 
          onAddToCart={handleAddToCart}
          onQuickView={setSelectedProduct}
        />
      )}

      {/* Category Grid */}
      {!selectedCategory && !searchQuery && (
        <CategoryGrid 
          categories={categories}
          onCategorySelect={handleCategorySelect}
        />
      )}

      {/* Featured Products */}
      {!selectedCategory && !searchQuery && featuredProducts.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
              <p className="text-gray-600">Handpicked favorites that define modern style</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onQuickView={setSelectedProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Product Bundles */}
      {!selectedCategory && !searchQuery && (
        <ProductBundles onAddToCart={handleAddToCart} />
      )}

      {/* Products Section */}
      <section id="products-section" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                {searchQuery 
                  ? `Search Results for "${searchQuery}"`
                  : selectedCategory 
                  ? `${categories.find(c => c.id === selectedCategory)?.name || ''} Collection`
                  : 'All Products'
                }
              </h2>
              <p className="text-gray-600 mt-2">
                {filteredProducts.length} products available
              </p>
            </div>
            
            {(selectedCategory || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSearchQuery('');
                  setFilters(prev => ({ ...prev, category: '' }));
                }}
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <ProductFilters
                categories={categories}
                onFilterChange={handleFilterChange}
                isOpen={showFilters}
                onToggle={() => setShowFilters(!showFilters)}
              />
              <div className="text-sm text-gray-600">
                {filteredProducts.length} products found
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">
                {searchQuery 
                  ? `No products found for "${searchQuery}"`
                  : 'No products found matching your filters.'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onQuickView={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Viewed */}
      <RecentlyViewed 
        onAddToCart={handleAddToCart}
        onQuickView={setSelectedProduct}
      />

      {/* Loyalty Program */}
      <LoyaltyProgram />

      {/* Newsletter Signup */}
      <NewsletterSignup />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">LUXE</h3>
              <p className="text-gray-400">
                Premium fashion for the modern lifestyle. Discover quality pieces that elevate your wardrobe.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Shop</h4>
              <ul className="space-y-2 text-gray-400">
                {categories.map((category) => (
                  <li key={category.id}>
                    <button
                      onClick={() => handleCategorySelect(category.id)}
                      className="hover:text-white transition-colors"
                    >
                      {category.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Customer Care</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Size Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Returns</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Shipping Info</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Newsletter</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 LUXE. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Social Proof */}
      <SocialProof />
    </div>
  );
}

export default App;