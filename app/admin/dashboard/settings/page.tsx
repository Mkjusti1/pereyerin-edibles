'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabaseClient';

export default function AdminSettings() {
  const [currentEmail, setCurrentEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setCurrentEmail(user.email || '');
      setNewEmail(user.email || '');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert('New passwords do not match!');
      return;
    }

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    const supabase = createClient();

    // First, verify current password by trying to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: currentEmail,
      password: currentPassword,
    });

    if (signInError) {
      alert('Current password is incorrect');
      setLoading(false);
      return;
    }

    // Update password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      alert('Error updating password: ' + updateError.message);
    } else {
      alert('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }

    setLoading(false);
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newEmail === currentEmail) {
      alert('New email is the same as current email');
      return;
    }

    if (!newEmail.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }

    setEmailLoading(true);

    const supabase = createClient();

    // Update email
    const { error } = await supabase.auth.updateUser({
      email: newEmail,
    });

    if (error) {
      alert('Error updating email: ' + error.message);
    } else {
      alert(
        'Email update initiated! Please check both your old and new email for confirmation links.'
      );
    }

    setEmailLoading(false);
  };

  return (
    <div>
      <h1 className='text-3xl font-bold text-gray-800 mb-8'>Admin Settings</h1>

      <div className='grid md:grid-cols-2 gap-6'>
        {/* Change Email */}
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-2xl font-bold text-gray-800 mb-6'>
            Change Email
          </h2>

          <form onSubmit={handleChangeEmail} className='space-y-4'>
            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Current Email
              </label>
              <input
                type='email'
                value={currentEmail}
                readOnly
                className='w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50'
              />
            </div>

            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                New Email *
              </label>
              <input
                type='email'
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='newemail@example.com'
              />
            </div>

            <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
              <p className='text-sm text-blue-800'>
                ℹ️ You will receive confirmation emails at both your current and
                new email addresses. You must confirm the change via the link in
                the email.
              </p>
            </div>

            <button
              type='submit'
              disabled={emailLoading}
              className='w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50'
            >
              {emailLoading ? 'Updating Email...' : 'Update Email'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className='bg-white rounded-xl shadow-lg p-6'>
          <h2 className='text-2xl font-bold text-gray-800 mb-6'>
            Change Password
          </h2>

          <form onSubmit={handleChangePassword} className='space-y-4'>
            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Current Password *
              </label>
              <input
                type='password'
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='••••••••'
              />
            </div>

            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                New Password *
              </label>
              <input
                type='password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='••••••••'
              />
              <p className='text-xs text-gray-600 mt-1'>Minimum 6 characters</p>
            </div>

            <div>
              <label className='block text-gray-700 font-semibold mb-2'>
                Confirm New Password *
              </label>
              <input
                type='password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                placeholder='••••••••'
              />
            </div>

            {newPassword &&
              confirmPassword &&
              newPassword !== confirmPassword && (
                <div className='bg-red-50 border border-red-200 rounded-lg p-3'>
                  <p className='text-sm text-red-800'>
                    ⚠️ Passwords do not match
                  </p>
                </div>
              )}

            {newPassword && newPassword.length < 6 && (
              <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-3'>
                <p className='text-sm text-yellow-800'>
                  ⚠️ Password must be at least 6 characters
                </p>
              </div>
            )}

            <button
              type='submit'
              disabled={loading}
              className='w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors disabled:opacity-50'
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Account Information */}
      <div className='bg-white rounded-xl shadow-lg p-6 mt-6'>
        <h2 className='text-2xl font-bold text-gray-800 mb-4'>
          Account Information
        </h2>

        <div className='grid md:grid-cols-2 gap-6'>
          <div>
            <p className='text-gray-600 text-sm mb-1'>Role</p>
            <p className='font-semibold text-gray-800'>Administrator</p>
          </div>

          <div>
            <p className='text-gray-600 text-sm mb-1'>Current Email</p>
            <p className='font-semibold text-gray-800'>{currentEmail}</p>
          </div>
        </div>

        <div className='mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
          <p className='text-sm text-yellow-800 font-semibold mb-2'>
            🔐 Security Tips
          </p>
          <ul className='text-xs text-yellow-700 space-y-1 list-disc list-inside'>
            <li>Use a strong, unique password</li>
            <li>Don't share your admin credentials with anyone</li>
            <li>Change your password regularly</li>
            <li>Enable two-factor authentication (coming soon)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
