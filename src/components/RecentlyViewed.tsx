import React, { useState, useEffect } from 'react';
import { supabase, Product } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import ProductCard from './ProductCard';

interface RecentlyViewedProps {
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export default function RecentlyViewed({ onAddToCart, onQuickView }: RecentlyViewedProps) {
  const { user } = useAuth();
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRecentlyViewed();
    }
  }, [user]);

  const fetchRecentlyViewed = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('recently_viewed')
      .select(`
        product:products(
          *,
          category:categories(*)
        )
      `)
      .eq('user_id', user.id)
      .order('viewed_at', { ascending: false })
      .limit(8);

    if (!error && data) {
      setRecentProducts(data.map(item => item.product).filter(Boolean));
    }
    setLoading(false);
  };

  const addToRecentlyViewed = async (productId: string) => {
    if (!user) return;

    await supabase
      .from('recently_viewed')
      .upsert({
        user_id: user.id,
        product_id: productId,
        viewed_at: new Date().toISOString(),
      });
  };

  // Expose the function to be used by other components
  React.useImperativeHandle(React.createRef(), () => ({
    addToRecentlyViewed,
  }));

  if (!user || recentProducts.length === 0) return null;

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Recently Viewed</h2>
          <p className="text-gray-600">Products you've been looking at</p>
        </div>

        {loading ? (
          <div className="text-center">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// Export the function to be used by other components
export const useRecentlyViewed = () => {
  const { user } = useAuth();

  const addToRecentlyViewed = async (productId: string) => {
    if (!user) return;

    await supabase
      .from('recently_viewed')
      .upsert({
        user_id: user.id,
        product_id: productId,
        viewed_at: new Date().toISOString(),
      });
  };

  return { addToRecentlyViewed };
};