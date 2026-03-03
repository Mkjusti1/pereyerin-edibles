'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/app/context/CartContext';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

// Dynamically import PaystackButton (client-side only)
const PaystackButton = dynamic(
  () => import('react-paystack').then((mod) => mod.PaystackButton),
  { ssr: false }
);

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();

  // Add this to debug
  console.log('Checkout Page - Cart items:', cart);
  console.log('Checkout Page - Cart count:', cart.length);

  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '';
  const deliveryFee = 2000;
  const totalAmount = cartTotal + deliveryFee;
  const amountInKobo = totalAmount * 100;

  // Ensure component is mounted (client-side)
  useEffect(() => {
    setMounted(true);
  }, []);

  const componentProps = {
    email: customerInfo.email,
    amount: amountInKobo,
    publicKey,
    text: 'Pay Now',
    onSuccess: (reference: any) => {
      handlePaymentSuccess(reference);
    },
    onClose: () => {
      console.log('Payment window closed');
    },
  };

  const handlePaymentSuccess = async (reference: any) => {
    try {
      const response = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: reference.reference,
          customerInfo,
          items: cart,
          totalAmount,
        }),
      });

      const result = await response.json();
      console.log('Payment result:', result);

      if (result.success) {
        console.log('clearing cart...');
        clearCart();
        console.log('cart cleared, redirecting...');
        router.push(`/order-confirmation?ref=${reference.reference}`);
      } else {
        alert(
          'Payment verification failed. Please contact support with reference: ' +
            reference.reference
        );
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      alert('Error processing order. Please contact support.');
    }
  };

  // Show loading while mounting
  if (!mounted) {
    return (
      <div className='min-h-screen bg-cream flex items-center justify-center'>
        <div className='text-xl text-gray-600'>Loading checkout...</div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className='min-h-screen bg-cream p-8'>
        <div className='max-w-2xl mx-auto text-center py-20'>
          <div className='text-6xl mb-4'>🛒</div>
          <h1 className='text-3xl font-bold text-gray-800 mb-4'>
            Your cart is empty
          </h1>
          <p className='text-gray-600 mb-8'>
            Add some delicious items to get started!
          </p>
          <a
            href='/'
            className='inline-block bg-[#5A3F36] text-white px-8 py-4 rounded-lg hover:bg-[#3B2A24] transition-colors font-semibold'
          >
            Continue Shopping
          </a>
        </div>
      </div>
    );
  }

  const isFormValid =
    customerInfo.name &&
    customerInfo.email &&
    customerInfo.phone &&
    customerInfo.address;

  return (
    <div className='min-h-screen bg-cream p-8'>
      <div className='max-w-6xl mx-auto'>
        <h1 className='text-4xl font-bold text-gray-800 mb-2'>Checkout</h1>
        <p className='text-gray-600 mb-8'>Complete your order</p>

        {/* Demo Mode Banner */}
        <div className='bg-blue-50 border-l-4 border-blue-500 p-4 mb-8 rounded-r-lg'>
          <div className='flex items-start'>
            <span className='text-2xl mr-3'>ℹ️</span>
            <div>
              <p className='font-bold text-blue-900 mb-1'>
                Portfolio Demo Mode
              </p>
              <p className='text-sm text-blue-800 mb-2'>
                This site uses Paystack's test environment. No real money will
                be charged.
              </p>
              <div className='bg-blue-100 rounded p-3 text-xs font-mono'>
                <p className='font-semibold text-blue-900 mb-1'>
                  Test Card Details:
                </p>
                <p>
                  Card:{' '}
                  <span className='bg-white px-2 py-1 rounded'>
                    4084 0840 8408 4081
                  </span>
                </p>
                <p>
                  Expiry:{' '}
                  <span className='bg-white px-2 py-1 rounded'>01/25</span>
                </p>
                <p>
                  CVV: <span className='bg-white px-2 py-1 rounded'>408</span>
                </p>
                <p>
                  PIN: <span className='bg-white px-2 py-1 rounded'>0000</span>
                </p>
                <p>
                  OTP:{' '}
                  <span className='bg-white px-2 py-1 rounded'>123456</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className='grid lg:grid-cols-3 gap-8'>
          {/* Customer Information */}
          <div className='lg:col-span-2 space-y-6'>
            <div className='bg-white rounded-xl shadow-lg p-8'>
              <h2 className='text-2xl font-bold text-gray-800 mb-6'>
                Customer Information
              </h2>

              <div className='space-y-4'>
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Full Name *
                  </label>
                  <input
                    type='text'
                    value={customerInfo.name}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, name: e.target.value })
                    }
                    required
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='John Doe'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Email Address *
                  </label>
                  <input
                    type='email'
                    value={customerInfo.email}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        email: e.target.value,
                      })
                    }
                    required
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='john@example.com'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Phone Number *
                  </label>
                  <input
                    type='tel'
                    value={customerInfo.phone}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        phone: e.target.value,
                      })
                    }
                    required
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='+234 801 234 5678'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Delivery Address *
                  </label>
                  <textarea
                    value={customerInfo.address}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        address: e.target.value,
                      })
                    }
                    required
                    rows={3}
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36]'
                    placeholder='Enter your full delivery address'
                  />
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className='bg-white rounded-xl shadow-lg p-8'>
              <h2 className='text-2xl font-bold text-gray-800 mb-6'>
                Order Items
              </h2>
              <div className='space-y-4'>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className='flex items-center gap-4 p-4 bg-gray-50 rounded-lg'
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className='w-20 h-20 object-cover rounded'
                    />
                    <div className='flex-1'>
                      <p className='font-semibold text-gray-800'>{item.name}</p>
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
          </div>

          {/* Order Summary */}
          <div className='lg:col-span-1'>
            <div className='bg-white rounded-xl shadow-lg p-6 sticky top-8'>
              <h2 className='text-2xl font-bold text-gray-800 mb-6'>
                Order Summary
              </h2>

              <div className='space-y-3 mb-6'>
                <div className='flex justify-between text-gray-700'>
                  <span>Subtotal ({cart.length} items)</span>
                  <span className='font-semibold'>
                    ₦{cartTotal.toLocaleString()}
                  </span>
                </div>
                <div className='flex justify-between text-gray-700'>
                  <span>Delivery Fee</span>
                  <span className='font-semibold'>
                    ₦{deliveryFee.toLocaleString()}
                  </span>
                </div>
                <div className='border-t pt-3 flex justify-between text-xl font-bold'>
                  <span>Total</span>
                  <span className='text-[#5A3F36]'>
                    ₦{totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className='bg-green-50 border border-green-200 rounded-lg p-4 mb-6'>
                <div className='flex items-start gap-2'>
                  <span className='text-2xl'>💳</span>
                  <div>
                    <p className='font-semibold text-green-900 mb-1'>
                      Secure Payment
                    </p>
                    <p className='text-sm text-green-700'>
                      Powered by Paystack - Cards, Bank Transfer, USSD supported
                    </p>
                  </div>
                </div>
              </div>

              {isFormValid ? (
                <PaystackButton
                  {...componentProps}
                  className='w-full bg-[#5A3F36] text-white py-4 rounded-lg font-bold hover:bg-[#3B2A24] transition-colors shadow-lg hover:shadow-xl'
                />
              ) : (
                <button
                  disabled
                  className='w-full bg-gray-400 text-gray-200 py-4 rounded-lg font-bold cursor-not-allowed'
                >
                  Fill in all details to proceed
                </button>
              )}

              <p className='text-xs text-gray-500 text-center mt-4'>
                🔒 Your payment information is secure and encrypted
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
