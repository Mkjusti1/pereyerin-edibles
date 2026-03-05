'use client';

import Link from 'next/link';
import { useCart } from '@/app/context/CartContext';
import SearchBar from './SearchBar';
import { useState } from 'react';

export default function Navbar() {
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className='bg-[#5A3F36] text-white shadow-lg sticky top-0 z-50'>
      <div className='max-w-7xl mx-auto px-4'>
        {/* Mobile Layout */}
        <div className='md:hidden'>
          {/* Top Row - Logo, Menu Button, Cart */}
          <div className='flex justify-between items-center h-14'>
            <Link href='/' className='text-lg font-bold'>
              🎂 Pereyerin
            </Link>

            <div className='flex items-center gap-3'>
              {/* Cart Icon - Always Visible on Mobile */}
              <Link href='/cart' className='relative'>
                <span className='text-2xl'>🛒</span>
                {cartCount > 0 && (
                  <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold'>
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Hamburger Menu */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className='text-white focus:outline-none p-2'
                aria-label='Toggle menu'
              >
                <svg
                  className='w-6 h-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M6 18L18 6M6 6l12 12'
                    />
                  ) : (
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M4 6h16M4 12h16M4 18h16'
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className='py-2 space-y-1 bg-[#5A3F36] border-t border-[#7A5F56]'>
              <Link
                href='/#products'
                onClick={() => setMobileMenuOpen(false)}
                className='block py-3 px-4 hover:bg-[#7A5F56] transition-colors'
              >
                Products
              </Link>
              <Link
                href='/#contact'
                onClick={() => setMobileMenuOpen(false)}
                className='block py-3 px-4 hover:bg-[#7A5F56] transition-colors'
              >
                Contact
              </Link>
              <Link
                href='/admin/login'
                onClick={() => setMobileMenuOpen(false)}
                className='block py-3 px-4 hover:bg-[#7A5F56] transition-colors'
              >
                Admin Login
              </Link>
              <Link
                href='/sales-rep/login'
                onClick={() => setMobileMenuOpen(false)}
                className='block py-3 px-4 hover:bg-[#7A5F56] transition-colors'
              >
                Sales Rep Login
              </Link>
            </div>
          )}

          {/* Search Bar */}
          <div className='py-2'>
            <SearchBar />
          </div>
        </div>

        {/* Desktop Layout */}
        <div className='hidden md:block'>
          <div className='flex justify-between items-center h-16'>
            <Link
              href='/'
              className='text-2xl font-bold hover:text-[#E8D9C4] transition-colors'
            >
              🎂 Pereyerin Edibles
            </Link>

            <div className='flex items-center space-x-6'>
              <Link
                href='/#products'
                className='hover:text-[#E8D9C4] transition-colors font-semibold'
              >
                Products
              </Link>
              <Link
                href='/#contact'
                className='hover:text-[#E8D9C4] transition-colors font-semibold'
              >
                Contact
              </Link>
              <Link
                href='/admin/login'
                className='hover:text-[#E8D9C4] transition-colors font-semibold'
              >
                Admin
              </Link>
              <Link
                href='/sales-rep/login'
                className='hover:text-[#E8D9C4] transition-colors font-semibold'
              >
                Sales Rep
              </Link>
              <Link
                href='/cart'
                className='relative hover:text-[#E8D9C4] transition-colors'
              >
                <span className='text-2xl'>🛒</span>
                {cartCount > 0 && (
                  <span className='absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold'>
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          <div className='pb-3'>
            <SearchBar />
          </div>
        </div>
      </div>
    </nav>
  );
}
