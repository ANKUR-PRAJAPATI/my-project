import React from 'react';
import { Category } from '../lib/supabase';

interface CategoryGridProps {
  categories: Category[];
  onCategorySelect: (categoryId: string) => void;
}

export default function CategoryGrid({ categories, onCategorySelect }: CategoryGridProps) {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore our curated collections designed for every style and occasion
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategorySelect(category.id)}
              className="group relative aspect-[3/4] rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <img
                src={category.image_url || '/placeholder.jpg'}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-white font-semibold text-xl mb-2">
                  {category.name}
                </h3>
                <span className="inline-block bg-white text-gray-900 px-4 py-2 rounded-md text-sm font-medium">
                  Shop Now
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}