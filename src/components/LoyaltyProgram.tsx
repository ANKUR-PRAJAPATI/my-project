import React, { useState, useEffect } from 'react';
import { Crown, Gift, Truck, Star, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

interface LoyaltyTier {
  id: string;
  name: string;
  min_points: number;
  discount_percentage: number;
  free_shipping: boolean;
  early_access: boolean;
  birthday_bonus: number;
  color_code: string;
}

interface UserLoyalty {
  current_points: number;
  total_spent: number;
  current_tier: LoyaltyTier;
  next_tier?: LoyaltyTier;
  points_to_next_tier: number;
}

export default function LoyaltyProgram() {
  const { user } = useAuth();
  const [tiers, setTiers] = useState<LoyaltyTier[]>([]);
  const [userLoyalty, setUserLoyalty] = useState<UserLoyalty | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoyaltyData();
  }, [user]);

  const fetchLoyaltyData = async () => {
    // Fetch loyalty tiers
    const { data: tiersData } = await supabase
      .from('loyalty_tiers')
      .select('*')
      .order('min_points', { ascending: true });

    if (tiersData) {
      setTiers(tiersData);

      if (user) {
        // Simulate user loyalty data (in real app, this would come from user profile)
        const mockUserPoints = 1500; // This would come from actual user data
        const mockTotalSpent = 750;

        const currentTier = tiersData
          .filter(tier => mockUserPoints >= tier.min_points)
          .sort((a, b) => b.min_points - a.min_points)[0] || tiersData[0];

        const nextTier = tiersData.find(tier => tier.min_points > mockUserPoints);
        const pointsToNext = nextTier ? nextTier.min_points - mockUserPoints : 0;

        setUserLoyalty({
          current_points: mockUserPoints,
          total_spent: mockTotalSpent,
          current_tier: currentTier,
          next_tier: nextTier,
          points_to_next_tier: pointsToNext
        });
      }
    }
    setLoading(false);
  };

  if (loading) return null;

  return (
    <section className="py-16 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Crown className="text-yellow-400" size={32} />
            <h2 className="text-3xl font-bold">LUXE Loyalty Program</h2>
          </div>
          <p className="text-purple-200 max-w-2xl mx-auto">
            Earn points with every purchase and unlock exclusive benefits as you climb the tiers.
          </p>
        </div>

        {/* User Status (if logged in) */}
        {user && userLoyalty && (
          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-12 backdrop-blur-sm">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">{userLoyalty.current_points}</div>
                <div className="text-purple-200">Current Points</div>
              </div>
              <div className="text-center">
                <div 
                  className="text-2xl font-bold mb-2"
                  style={{ color: userLoyalty.current_tier.color_code }}
                >
                  {userLoyalty.current_tier.name}
                </div>
                <div className="text-purple-200">Current Tier</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">
                  ${userLoyalty.total_spent.toFixed(0)}
                </div>
                <div className="text-purple-200">Total Spent</div>
              </div>
            </div>

            {userLoyalty.next_tier && (
              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm">Progress to {userLoyalty.next_tier.name}</span>
                  <span className="text-sm">{userLoyalty.points_to_next_tier} points to go</span>
                </div>
                <div className="bg-white bg-opacity-20 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${((userLoyalty.current_points - userLoyalty.current_tier.min_points) / 
                               (userLoyalty.next_tier.min_points - userLoyalty.current_tier.min_points)) * 100}%` 
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Loyalty Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {tiers.map((tier, index) => (
            <div 
              key={tier.id}
              className={`relative bg-white bg-opacity-10 rounded-xl p-6 backdrop-blur-sm border-2 transition-all hover:scale-105 ${
                userLoyalty?.current_tier.id === tier.id 
                  ? 'border-yellow-400 ring-2 ring-yellow-400 ring-opacity-50' 
                  : 'border-white border-opacity-20'
              }`}
            >
              {userLoyalty?.current_tier.id === tier.id && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
                    CURRENT
                  </div>
                </div>
              )}

              <div className="text-center">
                <div 
                  className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{ backgroundColor: tier.color_code }}
                >
                  <Crown size={24} className="text-white" />
                </div>
                
                <h3 className="text-xl font-bold mb-2" style={{ color: tier.color_code }}>
                  {tier.name}
                </h3>
                
                <div className="text-sm text-purple-200 mb-4">
                  {tier.min_points === 0 ? 'Starting tier' : `${tier.min_points}+ points`}
                </div>

                <div className="space-y-3">
                  {tier.discount_percentage > 0 && (
                    <div className="flex items-center space-x-2">
                      <Star size={16} className="text-yellow-400" />
                      <span className="text-sm">{tier.discount_percentage}% off all orders</span>
                    </div>
                  )}
                  
                  {tier.free_shipping && (
                    <div className="flex items-center space-x-2">
                      <Truck size={16} className="text-green-400" />
                      <span className="text-sm">Free shipping</span>
                    </div>
                  )}
                  
                  {tier.early_access && (
                    <div className="flex items-center space-x-2">
                      <Gift size={16} className="text-pink-400" />
                      <span className="text-sm">Early access to sales</span>
                    </div>
                  )}
                  
                  {tier.birthday_bonus > 0 && (
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-purple-400" />
                      <span className="text-sm">{tier.birthday_bonus} birthday points</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* How it Works */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold mb-8">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white bg-opacity-10 rounded-lg p-6 backdrop-blur-sm">
              <div className="text-4xl mb-4">🛍️</div>
              <h4 className="text-lg font-semibold mb-2">Shop & Earn</h4>
              <p className="text-purple-200 text-sm">
                Earn 1 point for every $1 spent on all purchases
              </p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-6 backdrop-blur-sm">
              <div className="text-4xl mb-4">⬆️</div>
              <h4 className="text-lg font-semibold mb-2">Level Up</h4>
              <p className="text-purple-200 text-sm">
                Reach point thresholds to unlock higher tiers and better rewards
              </p>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-6 backdrop-blur-sm">
              <div className="text-4xl mb-4">🎁</div>
              <h4 className="text-lg font-semibold mb-2">Enjoy Benefits</h4>
              <p className="text-purple-200 text-sm">
                Get exclusive discounts, free shipping, and VIP perks
              </p>
            </div>
          </div>
        </div>

        {!user && (
          <div className="mt-12 text-center">
            <div className="bg-white bg-opacity-10 rounded-xl p-8 backdrop-blur-sm">
              <h3 className="text-2xl font-bold mb-4">Ready to Start Earning?</h3>
              <p className="text-purple-200 mb-6">
                Sign up today and start earning points with your first purchase!
              </p>
              <button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-8 py-3 rounded-lg font-bold hover:from-yellow-500 hover:to-orange-600 transition-all">
                Join LUXE Loyalty
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}