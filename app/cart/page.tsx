'use client';

import { useCart } from '@/app/context/CartContext';
import Link from 'next/link';

export default function CartPage() {
  const { cart, cartTotal, removeFromCart, updateQuantity } = useCart();

  if (cart.length === 0) {
    return (
      <div className='min-h-screen bg-cream p-4 sm:p-8'>
        <div className='max-w-2xl mx-auto text-center py-12 sm:py-20'>
          <div className='text-6xl mb-4'>🛒</div>
          <h1 className='text-2xl sm:text-3xl font-bold text-gray-800 mb-4'>
            Your cart is empty
          </h1>
          <p className='text-gray-600 mb-8'>
            Start shopping and add some delicious items!
          </p>
          <Link
            href='/'
            className='inline-block bg-[#5A3F36] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-[#3B2A24] transition-colors font-semibold'
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-cream p-4 sm:p-8'>
      <div className='max-w-7xl mx-auto'>
        <h1 className='text-3xl sm:text-4xl font-bold text-gray-800 mb-6 sm:mb-8'>
          Shopping Cart
        </h1>

        <div className='grid lg:grid-cols-3 gap-6'>
          {/* Cart Items - Full width on mobile */}
          <div className='lg:col-span-2 space-y-4'>
            {cart.map((item) => (
              <div key={item.id} className='bg-white rounded-xl shadow-lg p-4'>
                <div className='flex gap-4'>
                  {/* Image - Smaller on mobile */}
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className='w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg flex-shrink-0'
                  />

                  {/* Product Details */}
                  <div className='flex-1 min-w-0'>
                    <h3 className='text-base sm:text-xl font-bold text-gray-800 mb-1 truncate'>
                      {item.name}
                    </h3>
                    <p className='text-[#5A3F36] font-bold text-lg mb-2 sm:mb-3'>
                      ₦{item.price.toLocaleString()}
                    </p>

                    {/* Quantity Controls - Stack on mobile */}
                    <div className='flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4'>
                      <div className='flex items-center gap-2'>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              Math.max(1, item.quantity - 1)
                            )
                          }
                          className='bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded font-bold text-lg active:bg-gray-400 transition-colors'
                        >
                          -
                        </button>
                        <span className='font-semibold w-8 text-center'>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className='bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded font-bold text-lg active:bg-gray-400 transition-colors'
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className='text-red-600 hover:text-red-800 font-semibold text-sm active:text-red-900 transition-colors'
                      >
                        Remove
                      </button>
                    </div>

                    {/* Item Total - Show on mobile */}
                    <p className='text-lg font-bold text-gray-800 mt-2 sm:hidden'>
                      Subtotal: ₦{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>

                  {/* Item Total - Show on desktop only */}
                  <div className='hidden sm:block text-right'>
                    <p className='text-xl font-bold text-gray-800'>
                      ₦{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className='lg:col-span-1'>
            <div className='bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-20'>
              <h2 className='text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6'>
                Order Summary
              </h2>

              <div className='space-y-2 sm:space-y-3 mb-4 sm:mb-6'>
                <div className='flex justify-between text-gray-700 text-sm sm:text-base'>
                  <span>Subtotal ({cart.length} items)</span>
                  <span className='font-semibold'>
                    ₦{cartTotal.toLocaleString()}
                  </span>
                </div>
                <div className='flex justify-between text-gray-700 text-sm sm:text-base'>
                  <span>Estimated Delivery</span>
                  <span className='font-semibold'>₦2,000</span>
                </div>
                <div className='border-t pt-2 sm:pt-3 flex justify-between text-lg sm:text-xl font-bold'>
                  <span>Total</span>
                  <span className='text-[#5A3F36]'>
                    ₦{(cartTotal + 2000).toLocaleString()}
                  </span>
                </div>
              </div>

              <Link
                href='/checkout'
                className='w-full bg-[#5A3F36] text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-[#3B2A24] active:bg-[#2A1A14] transition-colors mb-2 sm:mb-3 block text-center text-sm sm:text-base'
              >
                Proceed to Checkout
              </Link>

              <Link
                href='/'
                className='w-full text-center text-[#5A3F36] py-2 rounded-lg font-semibold hover:text-[#3B2A24] active:text-[#2A1A14] transition-colors block text-sm sm:text-base'
              >
                Continue Shopping
              </Link>

              <div className='mt-4 sm:mt-6 p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200'>
                <p className='text-xs sm:text-sm text-green-800 flex items-center gap-2'>
                  <span>✓</span>
                  <span>Free delivery on orders over ₦10,000</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
