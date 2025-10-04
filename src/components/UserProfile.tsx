import React, { useState, useEffect } from 'react';
import { User, MapPin, Package, Heart, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import { supabase, UserProfile as UserProfileType, UserAddress } from '../lib/supabase';
import AddressModal from './AddressModal';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user, signOut } = useAuth();
  const { wishlistItems } = useWishlist();
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      fetchUserData();
    }
  }, [isOpen, user]);

  const fetchUserData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    // Fetch profile
    const { data: profileData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    // Fetch addresses
    const { data: addressData } = await supabase
      .from('user_addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false });
    
    // Fetch orders
    const { data: orderData } = await supabase
      .from('orders')
      .select(`
        *,
        order_items(
          *,
          product:products(name, images)
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setProfile(profileData);
    setAddresses(addressData || []);
    setOrders(orderData || []);
    setLoading(false);
  };

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      const { error } = await supabase
        .from('user_addresses')
        .delete()
        .eq('id', addressId);
      
      if (!error) {
        fetchUserData();
      }
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-xl z-50 transform transition-transform duration-300">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">My Account</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              ×
            </button>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-gray-50 border-r border-gray-200 p-4">
              <div className="space-y-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-gray-900 text-white'
                          : 'text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Icon size={20} />
                      <span>{tab.label}</span>
                      {tab.id === 'wishlist' && wishlistItems.length > 0 && (
                        <span className="ml-auto bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded-full">
                          {wishlistItems.length}
                        </span>
                      )}
                    </button>
                  );
                })}
                
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={20} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-600">Loading...</div>
                </div>
              ) : (
                <>
                  {activeTab === 'profile' && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Email</label>
                            <p className="text-gray-900">{user?.email}</p>
                          </div>
                          {profile && (
                            <>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700">First Name</label>
                                  <p className="text-gray-900">{profile.first_name || 'Not provided'}</p>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                                  <p className="text-gray-900">{profile.last_name || 'Not provided'}</p>
                                </div>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700">Phone</label>
                                <p className="text-gray-900">{profile.phone || 'Not provided'}</p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'addresses' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">Saved Addresses</h3>
                        <button
                          onClick={() => setIsAddressModalOpen(true)}
                          className="bg-gray-900 text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors"
                        >
                          Add Address
                        </button>
                      </div>
                      
                      {addresses.length === 0 ? (
                        <div className="text-center py-8">
                          <MapPin size={48} className="mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-600">No addresses saved yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {addresses.map(address => (
                            <div key={address.id} className="bg-gray-50 p-4 rounded-lg">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {address.first_name} {address.last_name}
                                    {address.is_default && (
                                      <span className="ml-2 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                                        Default
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-sm text-gray-600 mt-1">
                                    {address.address_line_1}
                                    {address.address_line_2 && `, ${address.address_line_2}`}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {address.city}, {address.state} {address.postal_code}
                                  </div>
                                  <div className="text-sm text-gray-600">{address.country}</div>
                                </div>
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => {
                                      setEditingAddress(address);
                                      setIsAddressModalOpen(true);
                                    }}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAddress(address.id)}
                                    className="text-sm text-red-600 hover:text-red-800"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'orders' && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-gray-900">Order History</h3>
                      
                      {orders.length === 0 ? (
                        <div className="text-center py-8">
                          <Package size={48} className="mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-600">No orders yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {orders.map(order => (
                            <div key={order.id} className="bg-gray-50 p-4 rounded-lg">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <div className="font-medium text-gray-900">
                                    Order #{order.id.slice(0, 8)}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {new Date(order.created_at).toLocaleDateString()}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-medium text-gray-900">
                                    ${order.total}
                                  </div>
                                  <div className={`text-sm px-2 py-1 rounded ${
                                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                    order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                    order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {order.status}
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-2">
                                {order.order_items?.map((item: any) => (
                                  <div key={item.id} className="flex items-center space-x-3">
                                    <img
                                      src={item.product?.images?.[0] || '/placeholder.jpg'}
                                      alt={item.product?.name}
                                      className="w-12 h-12 object-cover rounded"
                                    />
                                    <div className="flex-1">
                                      <div className="text-sm font-medium text-gray-900">
                                        {item.product?.name}
                                      </div>
                                      <div className="text-xs text-gray-600">
                                        Qty: {item.quantity} • ${item.price}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'wishlist' && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-gray-900">My Wishlist</h3>
                      
                      {wishlistItems.length === 0 ? (
                        <div className="text-center py-8">
                          <Heart size={48} className="mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-600">No items in wishlist yet</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {wishlistItems.map(item => (
                            <div key={item.id} className="bg-gray-50 p-4 rounded-lg">
                              <img
                                src={item.product.images[0] || '/placeholder.jpg'}
                                alt={item.product.name}
                                className="w-full h-48 object-cover rounded-md mb-3"
                              />
                              <div className="space-y-2">
                                <h4 className="font-medium text-gray-900">{item.product.name}</h4>
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-gray-900">
                                    ${item.product.sale_price || item.product.price}
                                  </span>
                                  <button className="text-sm bg-gray-900 text-white px-3 py-1 rounded hover:bg-gray-800">
                                    Add to Cart
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => {
          setIsAddressModalOpen(false);
          setEditingAddress(null);
        }}
        address={editingAddress}
        onSave={() => {
          fetchUserData();
          setIsAddressModalOpen(false);
          setEditingAddress(null);
        }}
      />
    </>
  );
}