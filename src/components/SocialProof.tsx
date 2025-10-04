import React, { useState, useEffect } from 'react';
import { ShoppingBag, Users, Eye, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SocialProofItem {
  id: string;
  type: 'recent_purchase' | 'review_count' | 'visitor_count' | 'low_stock';
  message: string;
  customer_name?: string;
  location?: string;
  timestamp: string;
  product?: {
    name: string;
    images: string[];
  };
}

export default function SocialProof() {
  const [proofItems, setProofItems] = useState<SocialProofItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    fetchSocialProof();
  }, []);

  useEffect(() => {
    if (proofItems.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % proofItems.length);
        setIsVisible(false);
        setTimeout(() => setIsVisible(true), 300);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [proofItems.length]);

  const fetchSocialProof = async () => {
    const { data, error } = await supabase
      .from('social_proof')
      .select(`
        *,
        product:products(name, images)
      `)
      .eq('is_active', true)
      .order('timestamp', { ascending: false })
      .limit(20);

    if (!error && data) {
      setProofItems(data);
    }
  };

  if (proofItems.length === 0) return null;

  const currentItem = proofItems[currentIndex];

  const getIcon = (type: string) => {
    switch (type) {
      case 'recent_purchase':
        return <ShoppingBag size={16} className="text-green-600" />;
      case 'review_count':
        return <Users size={16} className="text-blue-600" />;
      case 'visitor_count':
        return <Eye size={16} className="text-purple-600" />;
      case 'low_stock':
        return <AlertTriangle size={16} className="text-orange-600" />;
      default:
        return <ShoppingBag size={16} className="text-gray-600" />;
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm">
      <div 
        className={`bg-white rounded-lg shadow-lg border border-gray-200 p-4 transform transition-all duration-300 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
      >
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-1">
            {getIcon(currentItem.type)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              {currentItem.customer_name && (
                <span className="font-medium text-gray-900 text-sm">
                  {currentItem.customer_name}
                </span>
              )}
              {currentItem.location && (
                <span className="text-xs text-gray-500">
                  from {currentItem.location}
                </span>
              )}
            </div>
            
            <p className="text-sm text-gray-700 mb-1">
              {currentItem.message}
              {currentItem.product && (
                <span className="font-medium"> "{currentItem.product.name}"</span>
              )}
            </p>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {getTimeAgo(currentItem.timestamp)}
              </span>
              
              {currentItem.product && currentItem.product.images[0] && (
                <img
                  src={currentItem.product.images[0]}
                  alt={currentItem.product.name}
                  className="w-8 h-8 rounded object-cover"
                />
              )}
            </div>
          </div>
        </div>
        
        {/* Progress indicator */}
        <div className="flex space-x-1 mt-3">
          {proofItems.slice(0, 5).map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded ${
                index === currentIndex % 5 ? 'bg-gray-900' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}