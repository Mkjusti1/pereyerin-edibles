'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface SaleItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export default function RecordSale() {
  const [products, setProducts] = useState<Product[]>([]);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);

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
  };

  const addSaleItem = (product: Product) => {
    const existingItem = saleItems.find(
      (item) => item.product_id === product.id
    );

    if (existingItem) {
      // Increase quantity
      setSaleItems(
        saleItems.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.unit_price,
              }
            : item
        )
      );
    } else {
      // Add new item
      setSaleItems([
        ...saleItems,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: product.price,
          total: product.price,
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeSaleItem(productId);
      return;
    }

    setSaleItems(
      saleItems.map((item) =>
        item.product_id === productId
          ? {
              ...item,
              quantity: newQuantity,
              total: newQuantity * item.unit_price,
            }
          : item
      )
    );
  };

  const removeSaleItem = (productId: string) => {
    setSaleItems(saleItems.filter((item) => item.product_id !== productId));
  };

  const calculateTotal = () => {
    return saleItems.reduce((sum, item) => sum + item.total, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saleItems.length === 0) {
      alert('Please add at least one item to the sale');
      return;
    }

    setLoading(true);

    const supabase = createClient();

    // Get current user and sales rep
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      alert('Not authenticated');
      setLoading(false);
      return;
    }

    const { data: salesRep } = await supabase
      .from('sales_reps')
      .select('*')
      .eq('auth_user_id', user.id)
      .single();

    if (!salesRep) {
      alert('Sales rep not found');
      setLoading(false);
      return;
    }

    const commissionRate = salesRep.commission_rate || 5;

    // Insert sale records for each item
    const saleRecords = saleItems.map((item) => ({
      sales_rep_id: salesRep.id,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_amount: item.total,
      commission_earned: (item.total * commissionRate) / 100,
    }));

    const { error } = await supabase.from('sales_records').insert(saleRecords);

    if (error) {
      console.error('Error recording sale:', error);
      alert('Error recording sale: ' + error.message);
    } else {
      alert('Sale recorded successfully!');
    }

    // Reset form
    setSaleItems([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setPaymentMethod('cash');
    setLoading(false);
  };

  return (
    <div>
      <h1 className='text-3xl font-bold text-gray-800 mb-8'>Record New Sale</h1>

      <form onSubmit={handleSubmit}>
        <div className='grid lg:grid-cols-3 gap-6'>
          {/* Products Selection */}
          <div className='lg:col-span-2'>
            <div className='bg-white rounded-xl shadow-lg p-6 mb-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>
                Select Products
              </h2>
              <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                {products.map((product) => (
                  <button
                    key={product.id}
                    type='button'
                    onClick={() => addSaleItem(product)}
                    className='bg-gray-50 hover:bg-[#E8D9C4] border-2 border-gray-200 hover:border-[#5A3F36] rounded-lg p-4 transition-all text-left'
                  >
                    <p className='font-semibold text-gray-800 mb-1'>
                      {product.name}
                    </p>
                    <p className='text-[#5A3F36] font-bold'>
                      ₦{product.price.toLocaleString()}
                    </p>
                    <p className='text-xs text-gray-600 mt-1'>
                      Stock: {product.stock}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Items */}
            <div className='bg-white rounded-xl shadow-lg p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>
                Sale Items
              </h2>
              {saleItems.length === 0 ? (
                <p className='text-gray-500 text-center py-8'>
                  No items selected. Click on products above to add them.
                </p>
              ) : (
                <div className='space-y-3'>
                  {saleItems.map((item) => (
                    <div
                      key={item.product_id}
                      className='flex items-center justify-between bg-gray-50 p-4 rounded-lg'
                    >
                      <div className='flex-1'>
                        <p className='font-semibold text-gray-800'>
                          {item.product_name}
                        </p>
                        <p className='text-sm text-gray-600'>
                          ₦{item.unit_price.toLocaleString()} each
                        </p>
                      </div>
                      <div className='flex items-center space-x-4'>
                        <div className='flex items-center space-x-2'>
                          <button
                            type='button'
                            onClick={() =>
                              updateQuantity(item.product_id, item.quantity - 1)
                            }
                            className='bg-gray-200 px-3 py-1 rounded hover:bg-gray-300'
                          >
                            -
                          </button>
                          <span className='font-semibold w-8 text-center'>
                            {item.quantity}
                          </span>
                          <button
                            type='button'
                            onClick={() =>
                              updateQuantity(item.product_id, item.quantity + 1)
                            }
                            className='bg-gray-200 px-3 py-1 rounded hover:bg-gray-300'
                          >
                            +
                          </button>
                        </div>
                        <p className='font-bold text-gray-800 w-24 text-right'>
                          ₦{item.total.toLocaleString()}
                        </p>
                        <button
                          type='button'
                          onClick={() => removeSaleItem(item.product_id)}
                          className='text-red-600 hover:text-red-800'
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Customer Info & Summary */}
          <div className='space-y-6'>
            {/* Customer Information */}
            <div className='bg-white rounded-xl shadow-lg p-6'>
              <h2 className='text-xl font-bold text-gray-800 mb-4'>
                Customer Info
              </h2>
              <div className='space-y-4'>
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Customer Name *
                  </label>
                  <input
                    type='text'
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className='w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='John Doe'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Phone Number *
                  </label>
                  <input
                    type='tel'
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className='w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='+234 801 234 5678'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Email (Optional)
                  </label>
                  <input
                    type='email'
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className='w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='john@email.com'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className='w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                  >
                    <option value='cash'>Cash</option>
                    <option value='transfer'>Bank Transfer</option>
                    <option value='card'>Card</option>
                    <option value='pos'>POS</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sale Summary */}
            <div className='bg-gradient-to-br from-[#5A3F36] to-[#3B2A24] text-white rounded-xl shadow-lg p-6'>
              <h2 className='text-xl font-bold mb-4'>Sale Summary</h2>
              <div className='space-y-3'>
                <div className='flex justify-between'>
                  <span>Subtotal:</span>
                  <span className='font-bold'>
                    ₦{calculateTotal().toLocaleString()}
                  </span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span>Your Commission (5%):</span>
                  <span className='font-bold text-green-300'>
                    ₦{((calculateTotal() * 5) / 100).toLocaleString()}
                  </span>
                </div>
                <div className='border-t border-white/20 pt-3 flex justify-between text-xl'>
                  <span className='font-bold'>Total:</span>
                  <span className='font-bold'>
                    ₦{calculateTotal().toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type='submit'
                disabled={loading || saleItems.length === 0}
                className='w-full bg-white text-[#3B2A24] py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed'
              >
                {loading ? 'Recording...' : '✓ Complete Sale'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
