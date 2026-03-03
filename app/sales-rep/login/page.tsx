'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabaseClient';

export default function SalesRepLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();

    try {
      // Step 1: Sign in with Supabase Auth
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (authError) {
        setError('Invalid email or password');
        setLoading(false);
        return;
      }

      // Step 2: Check if user is admin (block admins from sales rep portal)
      if (authData.user?.email === 'admin@pereyerin.com') {
        setError(
          'Admins cannot login to sales rep portal. Please use admin portal.'
        );
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      // Step 3: Get sales rep profile
      const { data: salesRep, error: repError } = await supabase
        .from('sales_reps')
        .select('*')
        .eq('auth_user_id', authData.user.id)
        .single();

      // If no sales rep found by auth_user_id, try by email
      if (!salesRep) {
        const { data: salesRepByEmail, error: emailError } = await supabase
          .from('sales_reps')
          .select('*')
          .eq('email', authData.user.email)
          .single();

        if (!salesRepByEmail) {
          setError('Sales rep account not found. Please contact admin.');
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        // Update auth_user_id if found by email
        await supabase
          .from('sales_reps')
          .update({ auth_user_id: authData.user.id })
          .eq('id', salesRepByEmail.id);

        // Check if inactive
        if (salesRepByEmail.status !== 'active') {
          setError('Your account is inactive. Please contact admin.');
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        // Success - redirect
        router.push('/sales-rep/dashboard');
        return;
      }

      // Step 4: Check if sales rep is active
      if (salesRep.status !== 'active') {
        setError('Your account is inactive. Please contact admin.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      // Step 5: Success - redirect to dashboard
      router.push('/sales-rep/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      setError('An error occurred during login');
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-[#5A3F36] to-[#3B2A24] flex items-center justify-center p-8'>
      <div className='bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-[#3B2A24] mb-2'>
            Sales Rep Portal
          </h1>
          <p className='text-gray-600'>Sign in to record your sales</p>
        </div>

        {error && (
          <div className='bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4'>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className='space-y-6'>
          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Email
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
              placeholder='john@pereyerin.com'
            />
          </div>

          <div>
            <label className='block text-gray-700 font-semibold mb-2'>
              Password
            </label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
              placeholder='••••••••'
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors disabled:opacity-50'
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className='mt-6 text-center'>
          <a href='/' className='text-[#5A3F36] hover:underline'>
            ← Back to Store
          </a>
        </div>
      </div>
    </div>
  );
}
