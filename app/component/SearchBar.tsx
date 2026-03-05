'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabaseClient';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image_url: string;
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Debounced search
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const timer = setTimeout(() => {
      searchProducts();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchProducts = async () => {
    setLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`name.ilike.%${query}%,category.ilike.%${query}%`)
      .limit(5);

    if (!error && data) {
      setResults(data);
      setShowResults(true);
    }
    setLoading(false);
  };

  return (
    <div ref={searchRef} className='relative w-full max-w-md'>
      <div className='relative'>
        <input
          type='text'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder='Search products...'
          className='w-full px-4 py-2 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#E8D9C4] text-sm'
        />
        <span className='absolute right-3 top-2.5 text-gray-400'>🔍</span>
      </div>

      {/* Search Results Dropdown */}
      {showResults && results.length > 0 && (
        <div className='absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl max-h-96 overflow-y-auto z-50'>
          {results.map((product) => (
            <Link
              key={product.id}
              href={`/product/${product.id}`}
              onClick={() => {
                setShowResults(false);
                setQuery('');
              }}
              className='flex items-center gap-3 p-3 hover:bg-gray-50 border-b last:border-b-0'
            >
              <img
                src={product.image_url}
                alt={product.name}
                className='w-12 h-12 object-cover rounded'
              />
              <div className='flex-1 min-w-0'>
                <p className='font-semibold text-gray-800 truncate text-sm'>
                  {product.name}
                </p>
                <p className='text-xs text-gray-500'>{product.category}</p>
              </div>
              <p className='font-bold text-[#5A3F36] text-sm'>
                ₦{product.price.toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* No Results */}
      {showResults && query.length >= 2 && results.length === 0 && !loading && (
        <div className='absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl p-4 z-50'>
          <p className='text-gray-500 text-center text-sm'>No products found</p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className='absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl p-4 z-50'>
          <p className='text-gray-500 text-center text-sm'>Searching...</p>
        </div>
      )}
    </div>
  );
}
