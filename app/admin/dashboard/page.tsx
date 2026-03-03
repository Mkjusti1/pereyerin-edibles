'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  lowStock: number;
  activeSalesReps: number;
  todaySales: number;
  weekSales: number;
  monthSales: number;
  pendingOrders: number;
  completedOrders: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStock: 0,
    activeSalesReps: 0,
    todaySales: 0,
    weekSales: 0,
    monthSales: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentSales, setRecentSales] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const supabase = createClient();

    try {
      // Fetch products
      const { data: products } = await supabase.from('products').select('*');
      const totalProducts = products?.length || 0;
      const lowStock = products?.filter((p) => p.stock < 10).length || 0;

      // Fetch sales reps
      const { data: salesReps } = await supabase.from('sales_reps').select('*');
      const activeSalesReps =
        salesReps?.filter((r) => r.status === 'active').length || 0;

      // Fetch sales records
      const { data: salesRecords } = await supabase
        .from('sales_records')
        .select('*');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const todaySalesRecords =
        salesRecords?.filter((r) => new Date(r.sale_date) >= today) || [];

      const weekSalesRecords =
        salesRecords?.filter((r) => new Date(r.sale_date) >= weekAgo) || [];

      const monthSalesRecords =
        salesRecords?.filter((r) => new Date(r.sale_date) >= monthAgo) || [];

      const todaySales = todaySalesRecords.reduce(
        (sum, r) => sum + parseFloat(r.total_amount || 0),
        0
      );

      const weekSales = weekSalesRecords.reduce(
        (sum, r) => sum + parseFloat(r.total_amount || 0),
        0
      );

      const monthSales = monthSalesRecords.reduce(
        (sum, r) => sum + parseFloat(r.total_amount || 0),
        0
      );

      const totalRevenue =
        salesRecords?.reduce(
          (sum, r) => sum + parseFloat(r.total_amount || 0),
          0
        ) || 0;

      // Fetch orders - THIS IS THE FIX
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*');

      // If there's an error or no orders table, use 0
      const totalOrders = orders?.length || 0;
      const pendingOrders =
        orders?.filter((o) => o.status === 'pending').length || 0;
      const completedOrders =
        orders?.filter((o) => o.status === 'completed').length || 0;

      if (ordersError) {
        console.log('Orders table might not exist yet:', ordersError.message);
      }

      setStats({
        totalProducts,
        totalOrders,
        totalRevenue,
        lowStock,
        activeSalesReps,
        todaySales,
        weekSales,
        monthSales,
        pendingOrders,
        completedOrders,
      });

      // Get recent sales for display
      const recent = salesRecords?.slice(0, 5) || [];
      setRecentSales(recent);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-gray-800'>Dashboard Overview</h1>
        <p className='text-gray-600 mt-2'>
          Welcome back! Here's what's happening today.
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        {/* Total Revenue */}
        <div className='bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-green-100 text-sm font-semibold uppercase'>
              Total Revenue
            </p>
            <span className='text-3xl'>💰</span>
          </div>
          <p className='text-4xl font-bold mb-2'>
            ₦{stats.totalRevenue.toLocaleString()}
          </p>
          <p className='text-green-100 text-sm'>All-time earnings</p>
        </div>

        {/* Today's Sales */}
        <div className='bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-blue-100 text-sm font-semibold uppercase'>
              Today's Sales
            </p>
            <span className='text-3xl'>📊</span>
          </div>
          <p className='text-4xl font-bold mb-2'>
            ₦{stats.todaySales.toLocaleString()}
          </p>
          <p className='text-blue-100 text-sm'>Sales made today</p>
        </div>

        {/* Total Orders */}
        <div className='bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-purple-100 text-sm font-semibold uppercase'>
              Total Orders
            </p>
            <span className='text-3xl'>🛒</span>
          </div>
          <p className='text-4xl font-bold mb-2'>{stats.totalOrders}</p>
          <p className='text-purple-100 text-sm'>
            {stats.pendingOrders > 0
              ? `${stats.pendingOrders} pending`
              : 'No pending orders'}
          </p>
        </div>

        {/* Low Stock Alert */}
        <div className='bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-red-100 text-sm font-semibold uppercase'>
              Low Stock
            </p>
            <span className='text-3xl'>⚠️</span>
          </div>
          <p className='text-4xl font-bold mb-2'>{stats.lowStock}</p>
          <p className='text-red-100 text-sm'>
            {stats.lowStock > 0
              ? 'Items need restocking'
              : 'All items in stock'}
          </p>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase mb-2'>
            This Week
          </p>
          <p className='text-3xl font-bold text-gray-800'>
            ₦{stats.weekSales.toLocaleString()}
          </p>
          <p className='text-sm text-gray-600 mt-1'>Last 7 days</p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase mb-2'>
            This Month
          </p>
          <p className='text-3xl font-bold text-gray-800'>
            ₦{stats.monthSales.toLocaleString()}
          </p>
          <p className='text-sm text-gray-600 mt-1'>Last 30 days</p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase mb-2'>
            Active Sales Reps
          </p>
          <p className='text-3xl font-bold text-gray-800'>
            {stats.activeSalesReps}
          </p>
          <p className='text-sm text-gray-600 mt-1'>Team members</p>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className='grid md:grid-cols-2 gap-6'>
        {/* Recent Sales */}
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-xl font-bold text-gray-800 mb-4'>Recent Sales</h2>
          {recentSales.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-gray-400 text-lg mb-2'>📊</p>
              <p className='text-gray-500'>No sales recorded yet</p>
              <p className='text-sm text-gray-400 mt-1'>
                Sales will appear here once recorded
              </p>
            </div>
          ) : (
            <div className='space-y-4'>
              {recentSales.map((sale, i) => (
                <div
                  key={i}
                  className='flex items-center justify-between p-4 bg-gray-50 rounded-lg'
                >
                  <div>
                    <p className='font-semibold text-gray-800'>
                      {sale.product_name}
                    </p>
                    <p className='text-sm text-gray-600'>
                      Qty: {sale.quantity}
                    </p>
                  </div>
                  <div className='text-right'>
                    <p className='font-bold text-green-600'>
                      ₦{parseFloat(sale.total_amount).toLocaleString()}
                    </p>
                    <p className='text-xs text-gray-500'>
                      {new Date(sale.sale_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-xl font-bold text-gray-800 mb-4'>
            Quick Actions
          </h2>
          <div className='space-y-3'>
            <a
              href='/admin/dashboard/products/add'
              className='block w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors text-center'
            >
              <span className='mr-2'>➕</span> Add New Product
            </a>
            <a
              href='/admin/dashboard/orders'
              className='block w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center'
            >
              <span className='mr-2'>📦</span> View All Orders
            </a>
            <a
              href='/admin/dashboard/sales-reps'
              className='block w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors text-center'
            >
              <span className='mr-2'>👥</span> Manage Sales Reps
            </a>
            <a
              href='/admin/dashboard/settings'
              className='block w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors text-center'
            >
              <span className='mr-2'>⚙️</span> Settings
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
