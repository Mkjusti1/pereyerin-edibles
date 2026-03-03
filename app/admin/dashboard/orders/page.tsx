'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  items: OrderItem[];
  total_amount: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'failed';
  created_at: string;
  sales_rep?: string;
}

export default function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      // If table doesn't exist yet, use mock data
      setOrders(getMockOrders());
    } else if (data) {
      setOrders(data);
    }
    setLoading(false);
  };

  // Mock data for demonstration (remove when you have real orders)
  const getMockOrders = (): Order[] => {
    return [
      {
        id: '1',
        customer_name: 'Amaka Okonkwo',
        customer_email: 'amaka@email.com',
        customer_phone: '+234 801 234 5678',
        customer_address: 'Lekki Phase 1, Lagos',
        items: [
          {
            product_id: '1',
            product_name: 'Chocolate Cake',
            quantity: 2,
            price: 6000,
          },
          {
            product_id: '2',
            product_name: 'Vanilla Cake',
            quantity: 1,
            price: 5500,
          },
        ],
        total_amount: 17500,
        status: 'pending',
        payment_status: 'pending',
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        customer_name: 'Chidi Mbah',
        customer_email: 'chidi@email.com',
        customer_phone: '+234 802 345 6789',
        customer_address: 'Victoria Island, Lagos',
        items: [
          {
            product_id: '3',
            product_name: 'Caramel Latte',
            quantity: 3,
            price: 1500,
          },
        ],
        total_amount: 4500,
        status: 'processing',
        payment_status: 'paid',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        sales_rep: 'John Doe',
      },
      {
        id: '3',
        customer_name: 'Funmi Adeleke',
        customer_email: 'funmi@email.com',
        customer_phone: '+234 803 456 7890',
        customer_address: 'Ikeja GRA, Lagos',
        items: [
          {
            product_id: '1',
            product_name: 'Chocolate Cake',
            quantity: 1,
            price: 6000,
          },
          {
            product_id: '4',
            product_name: 'Blueberry Muffin',
            quantity: 6,
            price: 800,
          },
        ],
        total_amount: 10800,
        status: 'completed',
        payment_status: 'paid',
        created_at: new Date(Date.now() - 172800000).toISOString(),
      },
      {
        id: '4',
        customer_name: 'Emeka Nnamdi',
        customer_email: 'emeka@email.com',
        customer_phone: '+234 804 567 8901',
        customer_address: 'Surulere, Lagos',
        items: [
          {
            product_id: '2',
            product_name: 'Vanilla Cake',
            quantity: 2,
            price: 5500,
          },
        ],
        total_amount: 11000,
        status: 'cancelled',
        payment_status: 'failed',
        created_at: new Date(Date.now() - 259200000).toISOString(),
      },
    ];
  };

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: Order['status']
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      console.error('Error updating order:', error);
      // For mock data, update locally
      setOrders(
        orders.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } else {
      fetchOrders();
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return styles[status];
  };

  const getPaymentBadge = (status: Order['payment_status']) => {
    const styles = {
      pending: 'bg-orange-100 text-orange-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return styles[status];
  };

  const filteredOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((order) => order.status === filterStatus);

  const totalRevenue = orders
    .filter((order) => order.payment_status === 'paid')
    .reduce((sum, order) => sum + order.total_amount, 0);

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending'
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === 'completed'
  ).length;

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading orders...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className='text-3xl font-bold text-gray-800 mb-8'>
        Orders Management
      </h1>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Total Orders
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            {orders.length}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Pending
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            {pendingOrders}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Completed
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            {completedOrders}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Total Revenue
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            ₦{totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className='bg-white rounded-xl shadow-lg p-6 mb-6'>
        <div className='flex items-center space-x-4'>
          <label className='font-semibold text-gray-700'>
            Filter by Status:
          </label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className='px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
          >
            <option value='all'>All Orders</option>
            <option value='pending'>Pending</option>
            <option value='processing'>Processing</option>
            <option value='completed'>Completed</option>
            <option value='cancelled'>Cancelled</option>
          </select>
          <div className='ml-auto text-gray-600'>
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className='bg-white rounded-xl shadow-lg overflow-hidden'>
        <table className='w-full'>
          <thead className='bg-gray-50 border-b'>
            <tr>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Order ID
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Customer
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Items
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Total
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Status
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Payment
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Date
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {filteredOrders.map((order) => (
              <tr key={order.id} className='hover:bg-gray-50'>
                <td className='px-6 py-4'>
                  <p className='font-semibold text-gray-800'>#{order.id}</p>
                  {order.sales_rep && (
                    <p className='text-xs text-gray-500'>
                      Rep: {order.sales_rep}
                    </p>
                  )}
                </td>
                <td className='px-6 py-4'>
                  <p className='font-semibold text-gray-800'>
                    {order.customer_name}
                  </p>
                  <p className='text-sm text-gray-600'>
                    {order.customer_phone}
                  </p>
                </td>
                <td className='px-6 py-4'>
                  <p className='text-gray-700'>{order.items.length} item(s)</p>
                  <p className='text-xs text-gray-500'>
                    {order.items.map((item) => item.product_name).join(', ')}
                  </p>
                </td>
                <td className='px-6 py-4 font-semibold text-gray-800'>
                  ₦{order.total_amount.toLocaleString()}
                </td>
                <td className='px-6 py-4'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status.charAt(0).toUpperCase() +
                      order.status.slice(1)}
                  </span>
                </td>
                <td className='px-6 py-4'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getPaymentBadge(
                      order.payment_status
                    )}`}
                  >
                    {order.payment_status.charAt(0).toUpperCase() +
                      order.payment_status.slice(1)}
                  </span>
                </td>
                <td className='px-6 py-4 text-sm text-gray-600'>
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className='px-6 py-4'>
                  <div className='flex space-x-2'>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className='bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700'
                    >
                      View
                    </button>
                    {order.status === 'pending' && (
                      <button
                        onClick={() =>
                          handleStatusUpdate(order.id, 'processing')
                        }
                        className='bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700'
                      >
                        Process
                      </button>
                    )}
                    {order.status === 'processing' && (
                      <button
                        onClick={() =>
                          handleStatusUpdate(order.id, 'completed')
                        }
                        className='bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700'
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            <div className='flex justify-between items-start mb-6'>
              <div>
                <h2 className='text-2xl font-bold text-gray-800'>
                  Order Details
                </h2>
                <p className='text-gray-600'>Order #{selectedOrder.id}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className='text-gray-500 hover:text-gray-700 text-2xl'
              >
                ×
              </button>
            </div>

            {/* Customer Info */}
            <div className='mb-6 bg-gray-50 p-4 rounded-lg'>
              <h3 className='font-bold text-gray-800 mb-2'>
                Customer Information
              </h3>
              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div>
                  <p className='text-gray-600'>Name:</p>
                  <p className='font-semibold'>{selectedOrder.customer_name}</p>
                </div>
                <div>
                  <p className='text-gray-600'>Phone:</p>
                  <p className='font-semibold'>
                    {selectedOrder.customer_phone}
                  </p>
                </div>
                <div className='col-span-2'>
                  <p className='text-gray-600'>Email:</p>
                  <p className='font-semibold'>
                    {selectedOrder.customer_email}
                  </p>
                </div>
                <div className='col-span-2'>
                  <p className='text-gray-600'>Delivery Address:</p>
                  <p className='font-semibold'>
                    {selectedOrder.customer_address}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className='mb-6'>
              <h3 className='font-bold text-gray-800 mb-3'>Order Items</h3>
              <div className='space-y-3'>
                {selectedOrder.items.map((item, index) => (
                  <div
                    key={index}
                    className='flex justify-between items-center bg-gray-50 p-4 rounded-lg'
                  >
                    <div>
                      <p className='font-semibold text-gray-800'>
                        {item.product_name}
                      </p>
                      <p className='text-sm text-gray-600'>
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className='font-bold text-gray-800'>
                      ₦{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className='border-t pt-4 mb-6'>
              <div className='flex justify-between items-center mb-2'>
                <p className='text-gray-600'>Subtotal:</p>
                <p className='font-semibold'>
                  ₦{selectedOrder.total_amount.toLocaleString()}
                </p>
              </div>
              <div className='flex justify-between items-center mb-2'>
                <p className='text-gray-600'>Delivery:</p>
                <p className='font-semibold'>₦2,000</p>
              </div>
              <div className='flex justify-between items-center text-lg font-bold border-t pt-2'>
                <p>Total:</p>
                <p className='text-[#5A3F36]'>
                  ₦{(selectedOrder.total_amount + 2000).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Status Update */}
            <div className='space-y-3'>
              <label className='block font-semibold text-gray-800'>
                Update Order Status:
              </label>
              <div className='grid grid-cols-2 gap-3'>
                <button
                  onClick={() => {
                    handleStatusUpdate(selectedOrder.id, 'pending');
                    setSelectedOrder(null);
                  }}
                  className='bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700'
                >
                  Pending
                </button>
                <button
                  onClick={() => {
                    handleStatusUpdate(selectedOrder.id, 'processing');
                    setSelectedOrder(null);
                  }}
                  className='bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700'
                >
                  Processing
                </button>
                <button
                  onClick={() => {
                    handleStatusUpdate(selectedOrder.id, 'completed');
                    setSelectedOrder(null);
                  }}
                  className='bg-green-600 text-white py-2 rounded-lg hover:bg-green-700'
                >
                  Completed
                </button>
                <button
                  onClick={() => {
                    handleStatusUpdate(selectedOrder.id, 'cancelled');
                    setSelectedOrder(null);
                  }}
                  className='bg-red-600 text-white py-2 rounded-lg hover:bg-red-700'
                >
                  Cancelled
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
