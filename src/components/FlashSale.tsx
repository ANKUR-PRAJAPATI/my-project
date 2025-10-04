import React, { useState, useEffect } from 'react';
import { Clock, Flame, ShoppingBag } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ProductCard from './ProductCard';

interface FlashSale {
  id: string;
  title: string;
  description: string;
  discount_percentage: number;
  start_time: string;
  end_time: string;
  max_quantity: number;
  current_quantity: number;
  products: any[];
}

interface FlashSaleProps {
  onAddToCart: (product: any) => void;
  onQuickView: (product: any) => void;
}

export default function FlashSale({ onAddToCart, onQuickView }: FlashSaleProps) {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [timeLeft, setTimeLeft] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFlashSales();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft: { [key: string]: string } = {};
      flashSales.forEach(sale => {
        const endTime = new Date(sale.end_time).getTime();
        const now = new Date().getTime();
        const difference = endTime - now;

        if (difference > 0) {
          const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((difference % (1000 * 60)) / 1000);
          newTimeLeft[sale.id] = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        } else {
          newTimeLeft[sale.id] = 'EXPIRED';
        }
      });
      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(timer);
  }, [flashSales]);

  const fetchFlashSales = async () => {
    const { data: salesData, error } = await supabase
      .from('flash_sales')
      .select(`
        *,
        flash_sale_products(
          *,
          product:products(
            *,
            category:categories(*)
          )
        )
      `)
      .eq('is_active', true)
      .gte('end_time', new Date().toISOString())
      .order('start_time', { ascending: true });

    if (!error && salesData) {
      const salesWithProducts = salesData.map(sale => ({
        ...sale,
        products: sale.flash_sale_products?.map((fsp: any) => ({
          ...fsp.product,
          sale_price: fsp.sale_price,
          flash_sale_price: fsp.sale_price,
          quantity_limit: fsp.quantity_limit
        })) || []
      }));
      setFlashSales(salesWithProducts);
    }
    setLoading(false);
  };

  if (loading || flashSales.length === 0) return null;

  return (
    <section className="py-16 bg-gradient-to-r from-red-600 to-pink-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {flashSales.map((sale) => (
          <div key={sale.id} className="mb-12">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Flame className="text-yellow-300" size={32} />
                <h2 className="text-3xl font-bold">{sale.title}</h2>
                <Flame className="text-yellow-300" size={32} />
              </div>
              
              <p className="text-xl mb-6 opacity-90">{sale.description}</p>
              
              <div className="flex items-center justify-center space-x-6 mb-6">
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <Clock size={24} />
                    <div>
                      <div className="text-sm opacity-80">Time Left</div>
                      <div className="text-2xl font-mono font-bold">
                        {timeLeft[sale.id] || 'Loading...'}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <div className="text-sm opacity-80">Discount</div>
                  <div className="text-2xl font-bold">{sale.discount_percentage}% OFF</div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-lg p-4">
                  <div className="text-sm opacity-80">Items Left</div>
                  <div className="text-2xl font-bold">
                    {sale.max_quantity - sale.current_quantity}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto">
                <div className="bg-white bg-opacity-20 rounded-full h-3">
                  <div 
                    className="bg-yellow-300 h-3 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${((sale.max_quantity - sale.current_quantity) / sale.max_quantity) * 100}%` 
                    }}
                  />
                </div>
                <p className="text-sm mt-2 opacity-80">
                  {sale.current_quantity} sold • {sale.max_quantity - sale.current_quantity} remaining
                </p>
              </div>
            </div>

            {/* Flash Sale Products */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {sale.products.slice(0, 4).map((product) => (
                <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-lg transform hover:scale-105 transition-transform">
                  <div className="relative">
                    <img
                      src={product.images[0] || '/placeholder.jpg'}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">
                      -{sale.discount_percentage}%
                    </div>
                    <div className="absolute top-2 right-2 bg-yellow-400 text-black px-2 py-1 rounded text-xs font-bold">
                      FLASH SALE
                    </div>
                  </div>
                  
                  <div className="p-4 text-gray-900">
                    <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                    <div className="flex items-center space-x-2 mb-3">
                      <span className="text-xl font-bold text-red-600">
                        ${product.flash_sale_price}
                      </span>
                      <span className="text-sm text-gray-500 line-through">
                        ${product.price}
                      </span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onQuickView(product)}
                        className="flex-1 bg-gray-100 text-gray-900 py-2 px-3 rounded text-sm font-medium hover:bg-gray-200 transition-colors"
                      >
                        Quick View
                      </button>
                      <button
                        onClick={() => onAddToCart(product)}
                        className="bg-red-600 text-white p-2 rounded hover:bg-red-700 transition-colors"
                      >
                        <ShoppingBag size={16} />
                      </button>
                    </div>
                    
                    {product.quantity_limit > 1 && (
                      <p className="text-xs text-gray-600 mt-2">
                        Limit {product.quantity_limit} per customer
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}