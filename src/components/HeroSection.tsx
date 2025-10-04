import React from 'react';

export default function HeroSection() {
  return (
    <div className="relative h-[500px] md:h-[600px] bg-gray-900 overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Fashion Hero"
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30" />
      </div>
      
      <div className="relative h-full flex items-center justify-center">
        <div className="text-center text-white max-w-2xl px-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            New Collection
          </h1>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Discover our latest arrivals and elevate your style with premium fashion pieces
          </p>
          <div className="space-x-4">
            <button className="bg-white text-gray-900 px-8 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors">
              Shop Women
            </button>
            <button className="border border-white text-white px-8 py-3 rounded-md font-medium hover:bg-white hover:text-gray-900 transition-colors">
              Shop Men
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}