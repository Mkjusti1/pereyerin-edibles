'use client';

import { useCart } from '@/app/context/CartContext';

export default function AddToCartButton({ product }: { product: any }) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  return (
    <button
      onClick={handleAddToCart}
      className='mt-8 bg-[#5A3F36] text-white px-6 py-3 rounded-lg hover:opacity-90 transition w-full md:w-auto'
    >
      Add to Cart
    </button>
  );
}
