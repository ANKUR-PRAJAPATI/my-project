import React, { useState } from 'react';
import { Mail, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');

    const { error: insertError } = await supabase
      .from('newsletters')
      .insert([{ email }]);

    if (insertError) {
      if (insertError.code === '23505') { // Unique constraint violation
        setError('This email is already subscribed to our newsletter.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } else {
      setSuccess(true);
      setEmail('');
      setTimeout(() => setSuccess(false), 5000);
    }

    setLoading(false);
  };

  return (
    <section className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white bg-opacity-10 p-3 rounded-full">
              <Mail size={32} />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold mb-4">Stay in Style</h2>
          <p className="text-gray-300 mb-8">
            Subscribe to our newsletter and be the first to know about new arrivals, 
            exclusive offers, and fashion tips from our style experts.
          </p>

          {success ? (
            <div className="bg-green-600 bg-opacity-20 border border-green-500 rounded-lg p-6">
              <div className="flex items-center justify-center space-x-2">
                <Check size={24} className="text-green-400" />
                <span className="text-green-400 font-medium">
                  Thank you for subscribing! Check your email for confirmation.
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto">
              <div className="flex space-x-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 px-4 py-3 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-md text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-white text-gray-900 px-6 py-3 rounded-md font-medium hover:bg-gray-100 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
              
              {error && (
                <p className="text-red-400 text-sm mt-3">{error}</p>
              )}
              
              <p className="text-gray-400 text-sm mt-4">
                By subscribing, you agree to our Privacy Policy and consent to receive updates from our company.
              </p>
            </form>
          )}

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-2xl font-bold mb-2">50K+</div>
              <div className="text-gray-400">Happy Subscribers</div>
            </div>
            <div>
              <div className="text-2xl font-bold mb-2">Weekly</div>
              <div className="text-gray-400">Style Updates</div>
            </div>
            <div>
              <div className="text-2xl font-bold mb-2">Exclusive</div>
              <div className="text-gray-400">Member Offers</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}