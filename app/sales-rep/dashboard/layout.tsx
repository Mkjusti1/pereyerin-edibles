'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabaseClient';

export default function SalesRepLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [repName, setRepName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();

    // Listen for auth changes
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        router.push('/sales-rep/login');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const checkAuth = async () => {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/sales-rep/login');
      return;
    }

    // Get sales rep info
    const { data: salesRep } = await supabase
      .from('sales_reps')
      .select('*')
      .eq('email', user.email)
      .single();

    if (!salesRep || salesRep.status !== 'active') {
      await supabase.auth.signOut();
      router.push('/sales-rep/login');
      return;
    }

    setRepName(salesRep.name);
    setIsAuthenticated(true);
    setLoading(false);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/sales-rep/login');
  };

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-xl text-gray-600'>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className='min-h-screen bg-gray-100'>
      <nav className='bg-[#3B2A24] text-white shadow-lg'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex justify-between items-center'>
          <div className='flex items-center space-x-8'>
            <h1 className='text-2xl font-bold'>PEREYERIN Sales</h1>
            <div className='flex space-x-4'>
              <Link
                href='/sales-rep/dashboard'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Dashboard
              </Link>
              <Link
                href='/sales-rep/dashboard/record-sale'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Record Sale
              </Link>
              <Link
                href='/sales-rep/dashboard/my-sales'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                My Sales
              </Link>
            </div>
          </div>
          <div className='flex items-center space-x-4'>
            <span className='text-sm'>Welcome, {repName}</span>
            <Link
              href='/'
              className='hover:text-[#E8D9C4] transition-colors text-sm'
            >
              View Store
            </Link>
            <button
              onClick={handleLogout}
              className='bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors text-sm'
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className='max-w-7xl mx-auto px-6 py-8'>{children}</main>
    </div>
  );
}
