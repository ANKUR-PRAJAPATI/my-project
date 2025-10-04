import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../lib/supabase';
import { useWishlist } from '../hooks/useWishlist';
import { useAuth } from '../hooks/useAuth';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const { user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0;

  const handleWishlistToggle = async () => {
    if (!user) {
      alert('Please sign in to add items to wishlist');
      return;
    }

    if (isInWishlist(product.id)) {
      await removeFromWishlist(product.id);
    } else {
      await addToWishlist(product.id);
    }
  };

  return (
    <div className="group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      {hasDiscount && (
        <div className="absolute top-3 left-3 z-10 bg-red-600 text-white px-2 py-1 text-xs font-medium rounded">
          -{discountPercentage}%
        </div>
      )}
      
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={product.images[0] || '/placeholder.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Overlay with actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300">
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex space-x-2">
              <button
                onClick={() => onQuickView(product)}
                className="bg-white text-gray-900 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                Quick View
              </button>
              <button
                onClick={() => onAddToCart(product)}
                className="bg-gray-900 text-white p-2 rounded-md hover:bg-gray-800 transition-colors"
              >
                <ShoppingBag size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Wishlist button */}
        <button 
          onClick={handleWishlistToggle}
          className="absolute top-3 right-3 p-2 bg-white bg-opacity-80 rounded-full hover:bg-opacity-100 transition-all"
        >
          <Heart 
            size={16} 
            className={`${
              isInWishlist(product.id) 
                ? 'text-red-500 fill-current' 
                : 'text-gray-600 hover:text-red-500'
            }`} 
          />
        </button>
      </div>

      <div className="p-4">
        <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">
          {product.name}
        </h3>
        
        <div className="flex items-center space-x-2 mb-2">
          {hasDiscount ? (
            <>
              <span className="text-lg font-semibold text-gray-900">
                ${product.sale_price}
              </span>
              <span className="text-sm text-gray-500 line-through">
                ${product.price}
              </span>
            </>
          ) : (
            <span className="text-lg font-semibold text-gray-900">
              ${product.price}
            </span>
          )}
        </div>

        {/* Rating */}
        {product.average_rating > 0 && (
          <div className="flex items-center space-x-1 mb-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-sm ${
                    i < Math.floor(product.average_rating) ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-600">
              ({product.review_count})
            </span>
          </div>
        )}

        {/* Size options preview */}
        {product.sizes.length > 0 && (
          <div className="flex space-x-1 mb-2">
            {product.sizes.slice(0, 4).map((size, index) => (
              <span
                key={index}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
              >
                {size}
              </span>
            ))}
            {product.sizes.length > 4 && (
              <span className="text-xs text-gray-500">+{product.sizes.length - 4}</span>
            )}
          </div>
        )}

        {/* Color options preview */}
        {product.colors.length > 0 && (
          <div className="flex space-x-1">
            {product.colors.slice(0, 4).map((color, index) => (
              <div
                key={index}
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ 
                  backgroundColor: color.toLowerCase() === 'white' ? '#ffffff' : 
                                 color.toLowerCase() === 'black' ? '#000000' :
                                 color.toLowerCase() === 'blue' ? '#3B82F6' :
                                 color.toLowerCase() === 'red' ? '#EF4444' :
                                 color.toLowerCase() === 'green' ? '#10B981' :
                                 color.toLowerCase() === 'brown' ? '#A3682E' :
                                 color.toLowerCase() === 'tan' ? '#D2B48C' :
                                 '#6B7280'
                }}
                title={color}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-xs text-gray-500 self-center">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}