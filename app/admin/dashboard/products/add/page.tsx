'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function AddProduct() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    stock: 0,
    image_url: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    const { data, error } = await supabase
      .from('products')
      .insert([formData])
      .select()
      .single();

    if (error) {
      alert('Error adding product: ' + error.message);
    } else {
      alert('Product added successfully!');
      router.push('/admin/dashboard/products');
    }

    setLoading(false);
  };

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-gray-800'>Add New Product</h1>
        <p className='text-gray-600 mt-2'>
          Fill in the details below to add a new product
        </p>
      </div>

      <div className='bg-white rounded-xl shadow-lg p-8 max-w-2xl'>
        <form onSubmit={handleSubmit} className='space-y-6'>
          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Product Name *
            </label>
            <input
              type='text'
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
              placeholder='e.g. Chocolate Cake'
            />
          </div>

          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
              rows={4}
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
              placeholder='Describe your product...'
            />
          </div>

          <div className='grid md:grid-cols-2 gap-6'>
            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Price (₦) *
              </label>
              <input
                type='number'
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: parseFloat(e.target.value),
                  })
                }
                required
                min='0'
                step='0.01'
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='5000'
              />
            </div>

            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Stock Quantity *
              </label>
              <input
                type='number'
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: parseInt(e.target.value) })
                }
                required
                min='0'
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='50'
              />
            </div>
          </div>

          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              required
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
            >
              <option value=''>Select a category</option>
              <option value='Cakes'>Cakes</option>
              <option value='Pastries'>Pastries</option>
              <option value='Drinks'>Drinks</option>
              <option value='Snacks'>Snacks</option>
            </select>
          </div>

          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Image URL *
            </label>
            <input
              type='url'
              value={formData.image_url}
              onChange={(e) =>
                setFormData({ ...formData, image_url: e.target.value })
              }
              required
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
              placeholder='https://images.unsplash.com/photo-...'
            />
            <p className='text-sm text-gray-600 mt-1'>
              Get free images from{' '}
              <a
                href='https://unsplash.com'
                target='_blank'
                className='text-blue-600 hover:underline'
              >
                Unsplash
              </a>
            </p>
          </div>

          {formData.image_url && (
            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Preview
              </label>
              <img
                src={formData.image_url}
                alt='Preview'
                className='w-full h-48 object-cover rounded-lg'
              />
            </div>
          )}

          <div className='flex space-x-4'>
            <button
              type='submit'
              disabled={loading}
              className='flex-1 bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors disabled:opacity-50'
            >
              {loading ? 'Adding Product...' : 'Add Product'}
            </button>
            <button
              type='button'
              onClick={() => router.push('/admin/dashboard/products')}
              className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors'
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
