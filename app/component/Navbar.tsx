'use client';
import Link from 'next/link';
import { useCart } from '@/app/context/CartContext';

export default function Navbar() {
  const { cartCount } = useCart();

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = `/#${sectionId}`;
    }
  };

  return (
    <nav className='bg-[#3B2A24] text-[#F5EDE6] px-8 py-4 shadow-md sticky top-0 z-50'>
      <div className='max-w-6xl mx-auto flex justify-between items-center'>
        <Link
          href='/'
          className='text-[#F5EDE6] font-bold text-xl hover:text-[#E8D9C4] transition-colors'
        >
          PEREYERIN EDIBLES
        </Link>

        <div className='flex items-center space-x-6'>
          <Link
            href='/'
            className='hover:text-[#E8D9C4] font-medium transition-colors'
          >
            Home
          </Link>

          <button
            onClick={() => scrollToSection('products')}
            className='hover:text-[#E8D9C4] font-medium transition-colors'
          >
            Products
          </button>

          <button
            onClick={() => scrollToSection('contact')}
            className='hover:text-[#E8D9C4] font-medium transition-colors'
          >
            Contact
          </button>

          <Link
            href='/cart'
            className='relative flex items-center hover:text-[#E8D9C4] transition-colors'
          >
            🛒 Cart
            {cartCount > 0 && (
              <span className='absolute -top-2 left-full ml-1 bg-[#D4917B] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold'>
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
