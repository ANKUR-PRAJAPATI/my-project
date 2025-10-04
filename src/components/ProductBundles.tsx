import React, { useState, useEffect } from 'react';
import { Package, Plus, ShoppingBag, Tag } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ProductBundle {
  id: string;
  name: string;
  description: string;
  bundle_price: number;
  savings_amount: number;
  products: Array<{
    id: string;
    name: string;
    price: number;
    images: string[];
    quantity: number;
  }>;
}

interface ProductBundlesProps {
  onAddToCart: (product: any) => void;
}

export default function ProductBundles({ onAddToCart }: ProductBundlesProps) {
  const [bundles, setBundles] = useState<ProductBundle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBundles();
  }, []);

  const fetchBundles = async () => {
    const { data, error } = await supabase
      .from('product_bundles')
      .select(`
        *,
        bundle_products(
          quantity,
          product:products(*)
        )
      `)
      .eq('is_active', true);

    if (!error && data) {
      const bundlesWithProducts = data.map(bundle => ({
        ...bundle,
        products: bundle.bundle_products?.map((bp: any) => ({
          ...bp.product,
          quantity: bp.quantity
        })) || []
      }));
      setBundles(bundlesWithProducts);
    }
    setLoading(false);
  };

  const calculateOriginalPrice = (products: any[]) => {
    return products.reduce((total, product) => total + (product.price * product.quantity), 0);
  };

  const handleAddBundleToCart = async (bundle: ProductBundle) => {
    // Add each product in the bundle to cart
    for (const product of bundle.products) {
      for (let i = 0; i < product.quantity; i++) {
        await onAddToCart(product);
      }
    }
  };

  if (loading || bundles.length === 0) return null;

  return (
    <section className="py-16 bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Package className="text-purple-600" size={32} />
            <h2 className="text-3xl font-bold text-gray-900">Bundle Deals</h2>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Save more when you buy together! Curated product combinations at special prices.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {bundles.map((bundle) => {
            const originalPrice = calculateOriginalPrice(bundle.products);
            const savingsPercentage = Math.round((bundle.savings_amount / originalPrice) * 100);

            return (
              <div key={bundle.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">{bundle.name}</h3>
                    <div className="bg-white bg-opacity-20 px-3 py-1 rounded-full">
                      <span className="text-sm font-medium">Save {savingsPercentage}%</span>
                    </div>
                  </div>
                  <p className="text-purple-100 mt-2">{bundle.description}</p>
                </div>

                <div className="p-6">
                  {/* Bundle Products */}
                  <div className="space-y-4 mb-6">
                    {bundle.products.map((product, index) => (
                      <div key={product.id}>
                        <div className="flex items-center space-x-4">
                          <img
                            src={product.images[0] || '/placeholder.jpg'}
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {product.name}
                            </h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-gray-600 text-sm">
                                ${product.price}
                              </span>
                              {product.quantity > 1 && (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  x{product.quantity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {index < bundle.products.length - 1 && (
                          <div className="flex justify-center mt-2">
                            <Plus size={16} className="text-gray-400" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Pricing */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-600">Individual Price:</span>
                      <span className="text-gray-500 line-through">
                        ${originalPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-600">Bundle Price:</span>
                      <span className="text-2xl font-bold text-purple-600">
                        ${bundle.bundle_price.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-green-600 font-medium flex items-center">
                        <Tag size={16} className="mr-1" />
                        You Save:
                      </span>
                      <span className="text-green-600 font-bold">
                        ${bundle.savings_amount.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAddBundleToCart(bundle)}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center space-x-2"
                    >
                      <ShoppingBag size={20} />
                      <span>Add Bundle to Cart</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}