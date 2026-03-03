'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [productId, setProductId] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    stock: 0,
    image_url: '',
  });

  useEffect(() => {
    const loadProduct = async () => {
      const { id } = await params;
      setProductId(id);
      await fetchProduct(id);
    };
    loadProduct();
  }, [params]);

  const fetchProduct = async (id: string) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      alert('Error loading product: ' + error.message);
      router.push('/admin/dashboard/products');
      return;
    }

    if (data) {
      setFormData({
        name: data.name,
        description: data.description || '',
        price: data.price,
        category: data.category,
        stock: data.stock,
        image_url: data.image_url,
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();

    const { error } = await supabase
      .from('products')
      .update(formData)
      .eq('id', productId);

    if (error) {
      alert('Error updating product: ' + error.message);
      setSaving(false);
      return;
    }

    alert('Product updated successfully!');
    router.push('/admin/dashboard/products');
  };

  const handleDelete = async () => {
    if (
      !confirm(
        'Are you sure you want to delete this product? This action cannot be undone.'
      )
    ) {
      return;
    }

    setSaving(true);

    const supabase = createClient();
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) {
      alert('Error deleting product: ' + error.message);
      setSaving(false);
      return;
    }

    alert('Product deleted successfully!');
    router.push('/admin/dashboard/products');
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading product...</div>
      </div>
    );
  }

  return (
    <div>
      <div className='mb-8 flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold text-gray-800'>Edit Product</h1>
          <p className='text-gray-600 mt-2'>Update product information</p>
        </div>
        <button
          onClick={() => router.push('/admin/dashboard/products')}
          className='bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors'
        >
          ← Back to Products
        </button>
      </div>

      <div className='grid lg:grid-cols-3 gap-8'>
        {/* Form - 2 columns */}
        <div className='lg:col-span-2 bg-white rounded-xl shadow-lg p-8'>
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
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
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
                    setFormData({
                      ...formData,
                      stock: parseInt(e.target.value),
                    })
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
                  rel='noopener noreferrer'
                  className='text-blue-600 hover:underline'
                >
                  Unsplash
                </a>
              </p>
            </div>

            <div className='flex space-x-4 pt-4'>
              <button
                type='submit'
                disabled={saving}
                className='flex-1 bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors disabled:opacity-50'
              >
                {saving ? 'Saving...' : 'Save Changes'}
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

        {/* Preview & Actions - 1 column */}
        <div className='lg:col-span-1 space-y-6'>
          {/* Image Preview */}
          <div className='bg-white rounded-xl shadow-lg p-6'>
            <h2 className='text-xl font-bold text-gray-800 mb-4'>Preview</h2>
            {formData.image_url ? (
              <img
                src={formData.image_url}
                alt='Preview'
                className='w-full h-48 object-cover rounded-lg mb-4'
                onError={(e) => {
                  e.currentTarget.src = '';
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className='w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-4'>
                <span className='text-gray-400'>No image</span>
              </div>
            )}
            <div className='space-y-2'>
              <p className='text-sm text-gray-600'>
                <span className='font-semibold'>Name:</span>{' '}
                {formData.name || 'Not set'}
              </p>
              <p className='text-sm text-gray-600'>
                <span className='font-semibold'>Price:</span> ₦
                {formData.price.toLocaleString()}
              </p>
              <p className='text-sm text-gray-600'>
                <span className='font-semibold'>Stock:</span> {formData.stock}
              </p>
              <p className='text-sm text-gray-600'>
                <span className='font-semibold'>Category:</span>{' '}
                {formData.category || 'Not set'}
              </p>
            </div>
          </div>

          {/* Danger Zone */}
          <div className='bg-red-50 border-2 border-red-200 rounded-xl p-6'>
            <h2 className='text-xl font-bold text-red-800 mb-4'>Danger Zone</h2>
            <p className='text-sm text-red-700 mb-4'>
              Once you delete a product, there is no going back. Please be
              certain.
            </p>
            <button
              onClick={handleDelete}
              disabled={saving}
              className='w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50'
            >
              {saving ? 'Deleting...' : 'Delete Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
