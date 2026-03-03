'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('ref');

  return (
    <div className='min-h-screen bg-cream flex items-center justify-center p-8'>
      <div className='bg-white rounded-2xl shadow-2xl p-12 max-w-lg w-full text-center'>
        <div className='w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce'>
          <span className='text-6xl'>✅</span>
        </div>

        <h1 className='text-4xl font-bold text-green-600 mb-4'>
          Payment Successful!
        </h1>

        <p className='text-gray-700 text-lg mb-6'>
          Thank you for your order! Your payment has been confirmed and your
          delicious treats are being prepared.
        </p>

        <div className='bg-gray-50 rounded-lg p-6 mb-8'>
          <p className='text-sm text-gray-600 mb-2'>Payment Reference</p>
          <p className='font-mono font-semibold text-gray-800 text-lg break-all'>
            {reference || 'N/A'}
          </p>
        </div>

        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8'>
          <p className='text-sm text-blue-800 flex items-center justify-center gap-2'>
            <span>📧</span>
            <span>A confirmation email has been sent to your inbox</span>
          </p>
        </div>

        <div className='space-y-3'>
          <a
            href='/'
            className='block w-full bg-[#5A3F36] text-white py-4 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors'
          >
            Continue Shopping
          </a>
          <p className='text-xs text-gray-500 mt-4'>
            Questions? Contact us at support@pereyerin.com
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmation() {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen bg-cream flex items-center justify-center'>
          <div className='text-xl text-gray-600'>Loading...</div>
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
