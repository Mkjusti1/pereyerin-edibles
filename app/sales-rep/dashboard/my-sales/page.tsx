'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface SaleRecord {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  commission_earned: number;
  sale_date: string;
}

export default function MySales() {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPeriod, setFilterPeriod] = useState('all');

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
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

    // Fetch sales records - RLS will automatically filter
    const { data, error } = await supabase
      .from('sales_records')
      .select('*')
      .eq('sales_rep_id', salesRep.id)
      .order('sale_date', { ascending: false });

    if (error || !data) {
      setSales(getMockSales());
    } else {
      setSales(data);
    }
    setLoading(false);
  };

  const getMockSales = (): SaleRecord[] => {
    return [
      {
        id: '1',
        product_name: 'Chocolate Cake',
        quantity: 2,
        unit_price: 6000,
        total_amount: 12000,
        commission_earned: 600,
        sale_date: new Date().toISOString(),
      },
      {
        id: '2',
        product_name: 'Vanilla Cake',
        quantity: 1,
        unit_price: 5500,
        total_amount: 5500,
        commission_earned: 275,
        sale_date: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '3',
        product_name: 'Caramel Latte',
        quantity: 3,
        unit_price: 1500,
        total_amount: 4500,
        commission_earned: 225,
        sale_date: new Date(Date.now() - 172800000).toISOString(),
      },
      {
        id: '4',
        product_name: 'Blueberry Muffin',
        quantity: 6,
        unit_price: 800,
        total_amount: 4800,
        commission_earned: 240,
        sale_date: new Date(Date.now() - 259200000).toISOString(),
      },
    ];
  };

  const filterSales = () => {
    const now = new Date();

    switch (filterPeriod) {
      case 'today':
        const today = new Date(now.setHours(0, 0, 0, 0));
        return sales.filter((sale) => new Date(sale.sale_date) >= today);

      case 'week':
        const weekAgo = new Date(now.setDate(now.getDate() - 7));
        return sales.filter((sale) => new Date(sale.sale_date) >= weekAgo);

      case 'month':
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
        return sales.filter((sale) => new Date(sale.sale_date) >= monthAgo);

      default:
        return sales;
    }
  };

  const filteredSales = filterSales();
  const totalSales = filteredSales.reduce(
    (sum, sale) => sum + sale.total_amount,
    0
  );
  const totalCommission = filteredSales.reduce(
    (sum, sale) => sum + sale.commission_earned,
    0
  );

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading sales...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className='text-3xl font-bold text-gray-800 mb-8'>
        My Sales History
      </h1>

      {/* Filter and Stats */}
      <div className='grid md:grid-cols-3 gap-6 mb-8'>
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <label className='block text-gray-700 font-semibold mb-2'>
            Filter Period
          </label>
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
            className='w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
          >
            <option value='all'>All Time</option>
            <option value='today'>Today</option>
            <option value='week'>This Week</option>
            <option value='month'>This Month</option>
          </select>
        </div>

        <div className='bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6'>
          <p className='text-blue-100 text-sm font-semibold uppercase mb-2'>
            Total Sales
          </p>
          <p className='text-3xl font-bold'>₦{totalSales.toLocaleString()}</p>
          <p className='text-blue-100 text-sm mt-1'>
            {filteredSales.length} transactions
          </p>
        </div>

        <div className='bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6'>
          <p className='text-green-100 text-sm font-semibold uppercase mb-2'>
            Commission Earned
          </p>
          <p className='text-3xl font-bold'>
            ₦{totalCommission.toLocaleString()}
          </p>
          <p className='text-green-100 text-sm mt-1'>5% commission rate</p>
        </div>
      </div>

      {/* Sales Table */}
      <div className='bg-white rounded-xl shadow-lg overflow-hidden'>
        <table className='w-full'>
          <thead className='bg-gray-50 border-b'>
            <tr>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Date
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Product
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Quantity
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Unit Price
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Total
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Commission
              </th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {filteredSales.length === 0 ? (
              <tr>
                <td colSpan={6} className='px-6 py-8 text-center text-gray-500'>
                  No sales recorded for this period
                </td>
              </tr>
            ) : (
              filteredSales.map((sale) => (
                <tr key={sale.id} className='hover:bg-gray-50'>
                  <td className='px-6 py-4 text-sm text-gray-600'>
                    {new Date(sale.sale_date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className='px-6 py-4'>
                    <p className='font-semibold text-gray-800'>
                      {sale.product_name}
                    </p>
                  </td>
                  <td className='px-6 py-4 text-gray-700'>{sale.quantity}</td>
                  <td className='px-6 py-4 text-gray-700'>
                    ₦{sale.unit_price.toLocaleString()}
                  </td>
                  <td className='px-6 py-4 font-semibold text-gray-800'>
                    ₦{sale.total_amount.toLocaleString()}
                  </td>
                  <td className='px-6 py-4 font-semibold text-green-600'>
                    ₦{sale.commission_earned.toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
