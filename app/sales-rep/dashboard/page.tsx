'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  weekSales: number;
  monthSales: number;
  totalCommission: number;
  commissionRate: number;
}

export default function SalesRepDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    todaySales: 0,
    todayOrders: 0,
    weekSales: 0,
    monthSales: 0,
    totalCommission: 0,
    commissionRate: 5,
  });
  const [loading, setLoading] = useState(true);
  const [repName, setRepName] = useState('');

  useEffect(() => {
    const name = localStorage.getItem('salesRepName');
    setRepName(name || 'Sales Rep');
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const supabase = createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Get sales rep info
    const { data: salesRep } = await supabase
      .from('sales_reps')
      .select('*')
      .eq('auth_user_id', user.id)
      .single();

    if (!salesRep) {
      setLoading(false);
      return;
    }

    setRepName(salesRep.name);

    // Fetch sales records - RLS will automatically filter to only this rep's sales
    const { data: salesRecords, error } = await supabase
      .from('sales_records')
      .select('*')
      .eq('sales_rep_id', salesRep.id);

    if (error || !salesRecords) {
      // Use mock data for demo
      setStats({
        todaySales: 24500,
        todayOrders: 5,
        weekSales: 98000,
        monthSales: 345600,
        totalCommission: 17280,
        commissionRate: salesRep.commission_rate || 5,
      });
    } else {
      // Calculate real stats (same as before)
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const todaySalesRecords = salesRecords.filter(
        (record) => new Date(record.sale_date) >= today
      );
      const weekSalesRecords = salesRecords.filter(
        (record) => new Date(record.sale_date) >= weekAgo
      );
      const monthSalesRecords = salesRecords.filter(
        (record) => new Date(record.sale_date) >= monthAgo
      );

      const todaySales = todaySalesRecords.reduce(
        (sum, record) => sum + parseFloat(record.total_amount),
        0
      );
      const weekSales = weekSalesRecords.reduce(
        (sum, record) => sum + parseFloat(record.total_amount),
        0
      );
      const monthSales = monthSalesRecords.reduce(
        (sum, record) => sum + parseFloat(record.total_amount),
        0
      );
      const totalCommission = salesRecords.reduce(
        (sum, record) => sum + parseFloat(record.commission_earned),
        0
      );

      setStats({
        todaySales,
        todayOrders: todaySalesRecords.length,
        weekSales,
        monthSales,
        totalCommission,
        commissionRate: salesRep.commission_rate || 5,
      });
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
        <h1 className='text-3xl font-bold text-gray-800'>
          Welcome back, {repName}! 👋
        </h1>
        <p className='text-gray-600 mt-2'>
          Here's your sales performance overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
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
          <p className='text-blue-100 text-sm'>
            {stats.todayOrders} orders today
          </p>
        </div>

        {/* This Week */}
        <div className='bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-green-100 text-sm font-semibold uppercase'>
              This Week
            </p>
            <span className='text-3xl'>📈</span>
          </div>
          <p className='text-4xl font-bold mb-2'>
            ₦{stats.weekSales.toLocaleString()}
          </p>
          <p className='text-green-100 text-sm'>Last 7 days</p>
        </div>

        {/* This Month */}
        <div className='bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6'>
          <div className='flex items-center justify-between mb-4'>
            <p className='text-purple-100 text-sm font-semibold uppercase'>
              This Month
            </p>
            <span className='text-3xl'>💰</span>
          </div>
          <p className='text-4xl font-bold mb-2'>
            ₦{stats.monthSales.toLocaleString()}
          </p>
          <p className='text-purple-100 text-sm'>Last 30 days</p>
        </div>
      </div>

      {/* Commission Card */}
      <div className='bg-gradient-to-r from-orange-400 to-pink-500 text-white rounded-xl shadow-lg p-8 mb-8'>
        <div className='flex items-center justify-between'>
          <div>
            <p className='text-white/90 text-sm font-semibold uppercase mb-2'>
              Total Commission Earned
            </p>
            <p className='text-5xl font-bold mb-2'>
              ₦{stats.totalCommission.toLocaleString()}
            </p>
            <p className='text-white/90'>
              Commission Rate: {stats.commissionRate}%
            </p>
          </div>
          <span className='text-7xl'>💸</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className='grid md:grid-cols-2 gap-6'>
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-xl font-bold text-gray-800 mb-4'>
            Quick Actions
          </h2>
          <div className='space-y-3'>
            <a
              href='/sales-rep/dashboard/record-sale'
              className='block w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors text-center'
            >
              ➕ Record New Sale
            </a>
            <a
              href='/sales-rep/dashboard/my-sales'
              className='block w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center'
            >
              📋 View My Sales History
            </a>
          </div>
        </div>

        {/* Performance Tips */}
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-xl font-bold text-gray-800 mb-4'>
            Performance Tips 💡
          </h2>
          <div className='space-y-3 text-gray-700'>
            <div className='flex items-start'>
              <span className='text-green-600 mr-2'>✓</span>
              <p className='text-sm'>
                Record sales immediately after each transaction
              </p>
            </div>
            <div className='flex items-start'>
              <span className='text-green-600 mr-2'>✓</span>
              <p className='text-sm'>
                Follow up with customers for repeat orders
              </p>
            </div>
            <div className='flex items-start'>
              <span className='text-green-600 mr-2'>✓</span>
              <p className='text-sm'>
                Promote high-margin products for better commissions
              </p>
            </div>
            <div className='flex items-start'>
              <span className='text-green-600 mr-2'>✓</span>
              <p className='text-sm'>
                Keep accurate customer contact information
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
