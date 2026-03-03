'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';

interface SalesRep {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  status: 'active' | 'inactive';
  total_sales: number;
  total_orders: number;
  commission_rate: number;
  created_at: string;
}

export default function SalesRepsManagement() {
  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRep, setEditingRep] = useState<SalesRep | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState({
    email: '',
    password: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    commission_rate: 5,
  });

  useEffect(() => {
    fetchSalesReps();
  }, []);

  const fetchSalesReps = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('sales_reps')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching sales reps:', error);
      // Use mock data if table doesn't exist
      setSalesReps(getMockSalesReps());
    } else if (data) {
      setSalesReps(data);
    }
    setLoading(false);
  };

  // Mock data for demonstration
  const getMockSalesReps = (): SalesRep[] => {
    return [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@pereyerin.com',
        phone: '+234 801 111 2222',
        password: 'john123',
        status: 'active',
        total_sales: 125000,
        total_orders: 23,
        commission_rate: 5.0,
        created_at: new Date(Date.now() - 2592000000).toISOString(),
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@pereyerin.com',
        phone: '+234 802 222 3333',
        password: 'jane123',
        status: 'active',
        total_sales: 98500,
        total_orders: 18,
        commission_rate: 5.0,
        created_at: new Date(Date.now() - 1728000000).toISOString(),
      },
      {
        id: '3',
        name: 'Michael Johnson',
        email: 'michael@pereyerin.com',
        phone: '+234 803 333 4444',
        password: 'michael123',
        status: 'inactive',
        total_sales: 45000,
        total_orders: 8,
        commission_rate: 4.5,
        created_at: new Date(Date.now() - 864000000).toISOString(),
      },
    ];
  };

  const handleAddRep = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/admin/create-sales-rep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          commission_rate: formData.commission_rate,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create sales rep');
      }

      // Show credentials modal
      setGeneratedCredentials({
        email: result.credentials.email,
        password: result.credentials.password,
      });
      setShowPasswordModal(true);

      alert('Sales rep created successfully!');

      fetchSalesReps();
      setShowAddModal(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        commission_rate: 5,
      });
    } catch (error: any) {
      console.error('Error creating sales rep:', error);
      alert('Error creating sales rep: ' + error.message);
    }

    setLoading(false);
  };

  const handleUpdateStatus = async (
    id: string,
    newStatus: 'active' | 'inactive'
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('sales_reps')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error('Error updating status:', error);
      // Update locally for demo
      setSalesReps(
        salesReps.map((rep) =>
          rep.id === id ? { ...rep, status: newStatus } : rep
        )
      );
    } else {
      fetchSalesReps();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sales rep?')) return;

    const supabase = createClient();
    const { error } = await supabase.from('sales_reps').delete().eq('id', id);

    if (error) {
      console.error('Error deleting sales rep:', error);
      // Delete locally for demo
      setSalesReps(salesReps.filter((rep) => rep.id !== id));
    } else {
      alert('Sales rep deleted successfully!');
      fetchSalesReps();
    }
  };

  const totalActiveSalesReps = salesReps.filter(
    (rep) => rep.status === 'active'
  ).length;
  const totalSales = salesReps.reduce((sum, rep) => sum + rep.total_sales, 0);
  const totalCommissions = salesReps.reduce(
    (sum, rep) => sum + (rep.total_sales * rep.commission_rate) / 100,
    0
  );

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-xl text-gray-600'>Loading sales reps...</div>
      </div>
    );
  }

  return (
    <div>
      <div className='flex justify-between items-center mb-8'>
        <h1 className='text-3xl font-bold text-gray-800'>
          Sales Representatives
        </h1>
        <button
          onClick={() => setShowAddModal(true)}
          className='bg-[#5A3F36] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors'
        >
          ➕ Add Sales Rep
        </button>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Total Reps
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            {salesReps.length}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Active Reps
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            {totalActiveSalesReps}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Total Sales
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            ₦{totalSales.toLocaleString()}
          </p>
        </div>

        <div className='bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500'>
          <p className='text-gray-500 text-sm font-semibold uppercase'>
            Commissions
          </p>
          <p className='text-3xl font-bold text-gray-800 mt-2'>
            ₦{totalCommissions.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Sales Reps Table */}
      <div className='bg-white rounded-xl shadow-lg overflow-hidden'>
        <table className='w-full'>
          <thead className='bg-gray-50 border-b'>
            <tr>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Name
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Contact
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Performance
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Commission
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Status
              </th>
              <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {salesReps.map((rep) => (
              <tr key={rep.id} className='hover:bg-gray-50'>
                <td className='px-6 py-4'>
                  <div>
                    <p className='font-semibold text-gray-800'>{rep.name}</p>
                    <p className='text-xs text-gray-500'>ID: {rep.id}</p>
                  </div>
                </td>
                <td className='px-6 py-4'>
                  <p className='text-sm text-gray-700'>{rep.email}</p>
                  <p className='text-xs text-gray-600'>{rep.phone}</p>
                </td>
                <td className='px-6 py-4'>
                  <p className='font-semibold text-gray-800'>
                    ₦{rep.total_sales.toLocaleString()}
                  </p>
                  <p className='text-xs text-gray-600'>
                    {rep.total_orders} orders
                  </p>
                </td>
                <td className='px-6 py-4'>
                  <p className='font-semibold text-gray-800'>
                    {rep.commission_rate}%
                  </p>
                  <p className='text-xs text-green-600'>
                    ₦
                    {(
                      (rep.total_sales * rep.commission_rate) /
                      100
                    ).toLocaleString()}{' '}
                    earned
                  </p>
                </td>
                <td className='px-6 py-4'>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      rep.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {rep.status.charAt(0).toUpperCase() + rep.status.slice(1)}
                  </span>
                </td>
                <td className='px-6 py-4'>
                  <div className='flex space-x-2'>
                    <button
                      onClick={() => setEditingRep(rep)}
                      className='bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700'
                    >
                      View
                    </button>
                    {rep.status === 'active' ? (
                      <button
                        onClick={() => handleUpdateStatus(rep.id, 'inactive')}
                        className='bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700'
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(rep.id, 'active')}
                        className='bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700'
                      >
                        Activate
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(rep.id)}
                      className='bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700'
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

      {/* Add Sales Rep Modal */}
      {showAddModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white rounded-xl p-8 max-w-md w-full'>
            <h2 className='text-2xl font-bold text-gray-800 mb-6'>
              Add New Sales Rep
            </h2>

            <form onSubmit={handleAddRep} className='space-y-4'>
              <div>
                <label className='block text-gray-700 font-semibold mb-2'>
                  Full Name
                </label>
                <input
                  type='text'
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                  placeholder='John Doe'
                />
              </div>

              <div>
                <label className='block text-gray-700 font-semibold mb-2'>
                  Email
                </label>
                <input
                  type='email'
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                  placeholder='john@pereyerin.com'
                />
              </div>

              <div>
                <label className='block text-gray-700 font-semibold mb-2'>
                  Phone
                </label>
                <input
                  type='tel'
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  required
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                  placeholder='+234 801 234 5678'
                />
              </div>

              <div>
                <label className='block text-gray-700 font-semibold mb-2'>
                  Commission Rate (%)
                </label>
                <input
                  type='number'
                  step='0.5'
                  value={formData.commission_rate}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      commission_rate: parseFloat(e.target.value),
                    })
                  }
                  required
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                  placeholder='5.0'
                />
              </div>

              <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
                <p className='text-sm text-blue-800'>
                  ℹ️ A secure password will be auto-generated and shown after
                  creation
                </p>
              </div>

              <div className='flex space-x-3 pt-4'>
                <button
                  type='submit'
                  disabled={loading}
                  className='flex-1 bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors disabled:opacity-50'
                >
                  {loading ? 'Creating...' : 'Create Sales Rep'}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      password: '',
                      commission_rate: 5,
                    });
                  }}
                  className='flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Sales Rep Modal */}
      {editingRep && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
            <div className='flex justify-between items-start mb-6'>
              <div>
                <h2 className='text-2xl font-bold text-gray-800'>
                  {editingRep.name}
                </h2>
                <p className='text-gray-600'>{editingRep.email}</p>
              </div>
              <button
                onClick={() => setEditingRep(null)}
                className='text-gray-500 hover:text-gray-700 text-2xl'
              >
                ×
              </button>
            </div>

            {/* Sales Rep Details */}
            <div className='grid md:grid-cols-2 gap-6 mb-6'>
              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>Phone Number</p>
                <p className='font-semibold text-gray-800'>
                  {editingRep.phone}
                </p>
              </div>

              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>Status</p>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    editingRep.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {editingRep.status.charAt(0).toUpperCase() +
                    editingRep.status.slice(1)}
                </span>
              </div>

              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>Total Sales</p>
                <p className='font-bold text-gray-800 text-xl'>
                  ₦{editingRep.total_sales.toLocaleString()}
                </p>
              </div>

              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>Total Orders</p>
                <p className='font-bold text-gray-800 text-xl'>
                  {editingRep.total_orders}
                </p>
              </div>

              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>Commission Rate</p>
                <p className='font-bold text-gray-800 text-xl'>
                  {editingRep.commission_rate}%
                </p>
              </div>

              <div className='bg-gray-50 p-4 rounded-lg'>
                <p className='text-gray-600 text-sm mb-1'>
                  Total Commission Earned
                </p>
                <p className='font-bold text-green-600 text-xl'>
                  ₦
                  {(
                    (editingRep.total_sales * editingRep.commission_rate) /
                    100
                  ).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Login Credentials */}
            <div className='bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6'>
              <h3 className='font-bold text-gray-800 mb-2'>
                Login Credentials
              </h3>
              <p className='text-sm text-gray-700'>
                <span className='font-semibold'>Email:</span> {editingRep.email}
              </p>
              <p className='text-sm text-gray-700'>
                <span className='font-semibold'>Password:</span>{' '}
                {editingRep.password}
              </p>
            </div>

            {/* Member Since */}
            <div className='text-sm text-gray-600 mb-6'>
              Member since{' '}
              {new Date(editingRep.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>

            <button
              onClick={() => setEditingRep(null)}
              className='w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors'
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
