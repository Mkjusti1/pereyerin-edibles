'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabaseClient';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();

    // Listen for auth changes
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        router.push('/admin/login');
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

    if (!user || user.email !== 'admin@pereyerin.com') {
      router.push('/admin/login');
    } else {
      setIsAuthenticated(true);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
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
            <h1 className='text-2xl font-bold'>PEREYERIN Admin</h1>
            <div className='flex space-x-4'>
              <Link
                href='/admin/dashboard'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Dashboard
              </Link>
              <Link
                href='/admin/dashboard/products'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Products
              </Link>
              <Link
                href='/admin/dashboard/orders'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Orders
              </Link>
              <Link
                href='/admin/dashboard/sales-reps'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Sales Reps
              </Link>
              <Link
                href='/admin/dashboard/settings'
                className='hover:text-[#E8D9C4] transition-colors'
              >
                Settings
              </Link>
            </div>
          </div>
          <div className='flex items-center space-x-4'>
            <Link href='/' className='hover:text-[#E8D9C4] transition-colors'>
              View Store
            </Link>
            <button
              onClick={handleLogout}
              className='bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors'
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
