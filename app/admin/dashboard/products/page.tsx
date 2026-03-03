'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
  description?: string;
}

export default function ProductsManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from('products').select('*');

    if (error) {
      console.error('Error fetching products:', error);
    } else if (data) {
      setProducts(data);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const supabase = createClient();
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      alert('Error deleting product');
    } else {
      alert('Product deleted successfully!');
      fetchProducts();
    }
  };

  const handleUpdateStock = async (id: string, newStock: number) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', id);

    if (error) {
      alert('Error updating stock');
    } else {
      fetchProducts();
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading products...</div>
      </div>
    );
  }

  return (
    <div>
      <div className='flex justify-between items-center mb-8'>
        <h1 className='text-3xl font-bold text-gray-800'>
          Products Management
        </h1>
        <a
          href='/admin/dashboard/products/add'
          className='bg-[#5A3F36] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors inline-block'
        >
          ➕ Add New Product
        </a>
      </div>

      {/* Products Table */}
      <div className='bg-white rounded-xl shadow-lg overflow-hidden'>
        <table className='w-full'>
          <thead className='bg-gray-50 border-b'>
            <tr>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Product
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Category
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Price
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Stock
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {products.map((product) => (
              <tr key={product.id} className='hover:bg-gray-50'>
                <td className='px-6 py-4'>
                  <div className='flex items-center'>
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className='w-12 h-12 rounded object-cover mr-4'
                    />
                    <div>
                      <p className='font-semibold text-gray-800'>
                        {product.name}
                      </p>
                      <p className='text-sm text-gray-500'>
                        {product.description?.slice(0, 40)}...
                      </p>
                    </div>
                  </div>
                </td>
                <td className='px-6 py-4 text-gray-700'>{product.category}</td>
                <td className='px-6 py-4 font-semibold text-gray-800'>
                  ₦{product.price.toLocaleString()}
                </td>
                <td className='px-6 py-4'>
                  <div className='flex items-center space-x-2'>
                    <button
                      onClick={() =>
                        handleUpdateStock(product.id, product.stock - 1)
                      }
                      className='bg-gray-200 px-2 py-1 rounded hover:bg-gray-300'
                      disabled={product.stock <= 0}
                    >
                      -
                    </button>
                    <span
                      className={`font-semibold ${
                        product.stock < 10 ? 'text-red-600' : 'text-gray-800'
                      }`}
                    >
                      {product.stock}
                    </span>
                    <button
                      onClick={() =>
                        handleUpdateStock(product.id, product.stock + 1)
                      }
                      className='bg-gray-200 px-2 py-1 rounded hover:bg-gray-300'
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className='px-6 py-4'>
                  <div className='flex space-x-2'>
                    <a
                      href={`/admin/dashboard/products/edit/${product.id}`}
                      className='bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 inline-block text-center'
                    >
                      Edit
                    </a>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className='bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700'
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
