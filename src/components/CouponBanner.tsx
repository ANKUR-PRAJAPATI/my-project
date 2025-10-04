import React, { useState, useEffect } from 'react';
import { X, Tag, Copy, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order_amount: number;
  valid_until: string;
}

export default function CouponBanner() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [currentCouponIndex, setCurrentCouponIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchActiveCoupons();
  }, []);

  useEffect(() => {
    if (coupons.length > 1) {
      const interval = setInterval(() => {
        setCurrentCouponIndex((prev) => (prev + 1) % coupons.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [coupons.length]);

  const fetchActiveCoupons = async () => {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('is_active', true)
      .gte('valid_until', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(3);

    if (!error && data) {
      setCoupons(data);
    }
  };

  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (!isVisible || coupons.length === 0) return null;

  const currentCoupon = coupons[currentCouponIndex];

  return (
    <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 relative">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1">
          <Tag size={20} />
          <div className="flex items-center space-x-4">
            <span className="font-medium">
              {currentCoupon.description}
            </span>
            <div className="flex items-center space-x-2">
              <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-mono">
                {currentCoupon.code}
              </span>
              <button
                onClick={() => copyToClipboard(currentCoupon.code)}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 p-1 rounded transition-colors"
                title="Copy code"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            <span className="text-sm opacity-90">
              Min. order: ${currentCoupon.minimum_order_amount}
            </span>
          </div>
        </div>

        {coupons.length > 1 && (
          <div className="flex space-x-1 mx-4">
            {coupons.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentCouponIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentCouponIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                }`}
              />
            ))}
          </div>
        )}

        <button
          onClick={() => setIsVisible(false)}
          className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}