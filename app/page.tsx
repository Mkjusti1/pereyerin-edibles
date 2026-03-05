'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabaseClient';
import Link from 'next/link';
import { useCart } from '@/app/context/CartContext';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
  description?: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from('products').select('*');

    if (error) {
      console.error('Error fetching products:', error);
    } else if (data) {
      setProducts(data);
    }
    setLoading(false);
  };

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Thanks for subscribing with ${email}!`);
    setEmail('');
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    addToCart({ ...product, quantity: 1 });
    alert(`${product.name} added to cart!`);
  };

  // Get featured products (first 3)
  const featuredProducts = products.slice(0, 3);

  return (
    <main className='min-h-screen bg-cream'>
      {/* Hero Section */}
      <section className='relative bg-gradient-to-r from-[#5A3F36] to-[#3B2A24] text-white py-24 px-8 overflow-hidden'>
        <div className='absolute inset-0 opacity-10'>
          <div className='absolute top-10 left-10 w-72 h-72 bg-cream rounded-full blur-3xl animate-pulse'></div>
          <div className='absolute bottom-10 right-10 w-96 h-96 bg-cream rounded-full blur-3xl animate-pulse delay-700'></div>
        </div>

        <div className='relative max-w-6xl mx-auto text-center'>
          <h1 className='text-5xl md:text-7xl font-bold mb-6 animate-fade-in-up'>
            PEREYERIN EDIBLES
          </h1>
          <p className='text-xl md:text-2xl mb-8 text-cream/90 animate-fade-in-up animation-delay-200'>
            Freshly baked goods made with love, delivered to your door
          </p>
          <button
            onClick={scrollToProducts}
            className='bg-cream text-[#3B2A24] px-8 py-4 rounded-lg font-semibold text-lg hover:bg-[#E8D9C4] transition-all duration-300 transform hover:scale-105 animate-fade-in-up animation-delay-400 shadow-lg hover:shadow-xl'
          >
            Shop Now
          </button>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className='py-20 px-8 bg-[#F5EBE0]'>
        <div className='max-w-7xl mx-auto'>
          <h2 className='text-4xl font-bold text-center mb-4 text-[#3B2A24] animate-fade-in'>
            Best Sellers
          </h2>
          <p className='text-center text-gray-600 mb-12 animate-fade-in animation-delay-100'>
            Our customers' favorite treats
          </p>

          {loading ? (
            <p className='text-center text-gray-500'>
              Loading featured products...
            </p>
          ) : featuredProducts.length === 0 ? (
            <div className='text-center py-20'>
              <div className='text-6xl mb-4'>🎂</div>
              <h3 className='text-2xl font-bold text-gray-800 mb-3'>
                No Products Yet
              </h3>
              <p className='text-gray-600 mb-6'>
                Our delicious products will appear here once added by our team.
              </p>
              <p className='text-sm text-gray-500'>
                Check back soon for amazing baked goods!
              </p>
            </div>
          ) : (
            /* Featured Products Section - Around line 80-120 */
            <div className='grid md:grid-cols-3 gap-8'>
              {featuredProducts.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className='group'
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className='bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up'>
                    {/* /* Image Container with FIXED HEIGHT */}
                    <div className='relative overflow-hidden h-64'>
                      {/* /* ← Add h-64 here */}
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-110'
                        /* ↑ Change h-64 to h-full */
                      />
                      <div className='absolute top-4 right-4 bg-[#5A3F36] text-white px-3 py-1 rounded-full text-sm font-semibold'>
                        Featured
                      </div>
                    </div>
                    <div className='p-6'>
                      <h3 className='text-2xl font-bold text-[#3B2A24] mb-2'>
                        {product.name}
                      </h3>
                      <p className='text-sm text-gray-600 mb-3'>
                        {product.category}
                      </p>
                      <p className='text-[#5A3F36] text-2xl font-bold mb-4'>
                        ₦{product.price.toLocaleString()}
                      </p>
                      <button className='w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors duration-300'>
                        View Details
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className='py-20 px-8 bg-white'>
        <div className='max-w-6xl mx-auto'>
          <h2 className='text-4xl font-bold text-center mb-4 text-[#3B2A24] animate-fade-in'>
            Why Choose Us
          </h2>
          <p className='text-center text-gray-600 mb-16 animate-fade-in animation-delay-100'>
            What makes us special
          </p>

          <div className='grid md:grid-cols-3 gap-10'>
            <div className='text-center group animate-slide-up animation-delay-100'>
              <div className='w-20 h-20 bg-[#F5EBE0] rounded-full flex items-center justify-center mx-auto mb-6 text-5xl transform transition-all duration-300 group-hover:scale-110 group-hover:bg-[#E8D9C4]'>
                🚚
              </div>
              <h3 className='font-bold text-2xl mb-3 text-[#3B2A24]'>
                Fast Delivery
              </h3>
              <p className='text-gray-600 text-lg'>
                Same-day delivery available within Lagos
              </p>
            </div>

            <div className='text-center group animate-slide-up animation-delay-200'>
              <div className='w-20 h-20 bg-[#F5EBE0] rounded-full flex items-center justify-center mx-auto mb-6 text-5xl transform transition-all duration-300 group-hover:scale-110 group-hover:bg-[#E8D9C4]'>
                🌾
              </div>
              <h3 className='font-bold text-2xl mb-3 text-[#3B2A24]'>
                Fresh Ingredients
              </h3>
              <p className='text-gray-600 text-lg'>
                Only the finest quality ingredients in every bite
              </p>
            </div>

            <div className='text-center group animate-slide-up animation-delay-300'>
              <div className='w-20 h-20 bg-[#F5EBE0] rounded-full flex items-center justify-center mx-auto mb-6 text-5xl transform transition-all duration-300 group-hover:scale-110 group-hover:bg-[#E8D9C4]'>
                💯
              </div>
              <h3 className='font-bold text-2xl mb-3 text-[#3B2A24]'>
                100% Satisfaction
              </h3>
              <p className='text-gray-600 text-lg'>
                Love it or your money back, guaranteed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* All Products Section */}
      <section id='products' className='py-20 px-8 bg-cream'>
        <div className='max-w-7xl mx-auto'>
          <h2 className='text-4xl font-bold text-center mb-4 text-[#3B2A24] animate-fade-in'>
            Our Products
          </h2>
          <p className='text-center text-gray-600 mb-12 animate-fade-in animation-delay-100'>
            Explore our full range of delicious treats
          </p>

          {loading ? (
            <p className='text-center text-gray-500'>Loading products...</p>
          ) : products.length === 0 ? (
            <div className='text-center py-20 bg-white rounded-xl shadow-lg'>
              <div className='text-6xl mb-6'>🍰</div>
              <h3 className='text-3xl font-bold text-gray-800 mb-4'>
                Coming Soon!
              </h3>
              <p className='text-gray-600 text-lg mb-6 max-w-2xl mx-auto'>
                We're preparing an amazing selection of freshly baked goods for
                you. Our products will be available here very soon!
              </p>
              <div className='flex justify-center gap-4'>
                <a
                  href='#contact'
                  className='bg-[#5A3F36] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors'
                >
                  Contact Us
                </a>
                <a
                  href='#newsletter'
                  className='bg-white border-2 border-[#5A3F36] text-[#5A3F36] px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors'
                >
                  Get Notified
                </a>
              </div>
            </div>
          ) : (
            /* All Products Section - Around line 250-290 */
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
              {products.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className='bg-white rounded-lg shadow-md overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer animate-fade-in-up'>
                    {/* Image Container with FIXED HEIGHT */}
                    <div className='relative overflow-hidden h-48'>
                      {' '}
                      {/* ← Add container with h-48 */}
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className='w-full h-full object-cover transition-transform duration-500 hover:scale-110'
                        /* ↑ Change to h-full */
                      />
                    </div>
                    <div className='p-4'>
                      <h3 className='text-lg font-semibold text-[#3B2A24] mb-1'>
                        {product.name}
                      </h3>
                      <p className='text-sm text-gray-600 mb-2'>
                        {product.category}
                      </p>
                      <p className='text-[#5A3F36] font-bold text-xl mb-3'>
                        ₦{product.price.toLocaleString()}
                      </p>
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className='w-full bg-[#5A3F36] text-white px-4 py-2 rounded font-semibold transition-all duration-300 hover:bg-[#3B2A24] transform hover:translate-y-[-2px]'
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Us Section */}
      <section className='py-20 px-8 bg-[#E8D9C4]'>
        <div className='max-w-4xl mx-auto text-center animate-fade-in'>
          <h2 className='text-4xl font-bold mb-6 text-[#3B2A24]'>Our Story</h2>
          <p className='text-lg text-gray-700 leading-relaxed mb-6'>
            At Pereyerin Edibles, we believe that every celebration deserves
            something special. Founded in 2020, we've been crafting delicious
            baked goods that bring joy to families across Lagos.
          </p>
          <p className='text-lg text-gray-700 leading-relaxed'>
            From our signature chocolate cakes to our fluffy vanilla delights,
            every item is made fresh daily with premium ingredients and lots of
            love. We're not just baking – we're creating memories, one treat at
            a time.
          </p>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className='py-20 px-8 bg-white'>
        <div className='max-w-6xl mx-auto'>
          <h2 className='text-4xl font-bold text-center mb-4 text-[#3B2A24] animate-fade-in'>
            What Our Customers Say
          </h2>
          <p className='text-center text-gray-600 mb-16 animate-fade-in animation-delay-100'>
            Don't just take our word for it
          </p>

          <div className='grid md:grid-cols-3 gap-8'>
            <div className='bg-[#F5EBE0] p-8 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 animate-slide-up animation-delay-100'>
              <div className='flex mb-4'>
                {[...Array(5)].map((_, i) => (
                  <span key={i} className='text-yellow-500 text-xl'>
                    ⭐
                  </span>
                ))}
              </div>
              <p className='text-gray-700 mb-6 italic'>
                "Best chocolate cake I've ever had! Ordered for my daughter's
                birthday and everyone loved it. Will definitely order again!"
              </p>
              <p className='font-bold text-[#3B2A24]'>- Amaka O.</p>
            </div>

            <div className='bg-[#F5EBE0] p-8 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 animate-slide-up animation-delay-200'>
              <div className='flex mb-4'>
                {[...Array(5)].map((_, i) => (
                  <span key={i} className='text-yellow-500 text-xl'>
                    ⭐
                  </span>
                ))}
              </div>
              <p className='text-gray-700 mb-6 italic'>
                "Fast delivery and the vanilla cake was so fresh! Love
                supporting local businesses like this. Highly recommend!"
              </p>
              <p className='font-bold text-[#3B2A24]'>- Chidi M.</p>
            </div>

            <div className='bg-[#F5EBE0] p-8 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 animate-slide-up animation-delay-300'>
              <div className='flex mb-4'>
                {[...Array(5)].map((_, i) => (
                  <span key={i} className='text-yellow-500 text-xl'>
                    ⭐
                  </span>
                ))}
              </div>
              <p className='text-gray-700 mb-6 italic'>
                "The red velvet cake was absolutely divine! Perfect texture, not
                too sweet. This is now my go-to bakery!"
              </p>
              <p className='font-bold text-[#3B2A24]'>- Funmi A.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id='contact' className='py-20 px-8 bg-white'>
        <div className='max-w-6xl mx-auto'>
          <h2 className='text-4xl font-bold text-center mb-4 text-[#3B2A24] animate-fade-in'>
            Get In Touch
          </h2>
          <p className='text-center text-gray-600 mb-16 animate-fade-in animation-delay-100'>
            We'd love to hear from you!
          </p>

          <div className='grid md:grid-cols-2 gap-12'>
            {/* Contact Info */}
            <div className='space-y-6 animate-slide-up animation-delay-100'>
              <div className='flex items-start'>
                <span className='text-3xl mr-4'>📍</span>
                <div>
                  <h3 className='font-bold text-xl text-[#3B2A24] mb-1'>
                    Address
                  </h3>
                  <p className='text-gray-700'>Lagos, Nigeria</p>
                </div>
              </div>

              <div className='flex items-start'>
                <span className='text-3xl mr-4'>📞</span>
                <div>
                  <h3 className='font-bold text-xl text-[#3B2A24] mb-1'>
                    Phone
                  </h3>
                  <p className='text-gray-700'>+234 XXX XXX XXXX</p>
                </div>
              </div>

              <div className='flex items-start'>
                <span className='text-3xl mr-4'>✉️</span>
                <div>
                  <h3 className='font-bold text-xl text-[#3B2A24] mb-1'>
                    Email
                  </h3>
                  <p className='text-gray-700'>info@pereyerinedibles.com</p>
                </div>
              </div>

              <div className='flex items-start'>
                <span className='text-3xl mr-4'>🕐</span>
                <div>
                  <h3 className='font-bold text-xl text-[#3B2A24] mb-1'>
                    Hours
                  </h3>
                  <p className='text-gray-700'>Mon - Sat: 8AM - 8PM</p>
                  <p className='text-gray-700'>Sunday: 10AM - 6PM</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className='bg-[#F5EBE0] rounded-xl p-8 shadow-lg animate-slide-up animation-delay-200'>
              <h3 className='text-2xl font-bold text-[#3B2A24] mb-6'>
                Send us a message
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert('Message sent!');
                }}
                className='space-y-4'
              >
                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Name
                  </label>
                  <input
                    type='text'
                    required
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36] bg-white'
                    placeholder='Your name'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Email
                  </label>
                  <input
                    type='email'
                    required
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36] bg-white'
                    placeholder='your@email.com'
                  />
                </div>

                <div>
                  <label className='block text-gray-700 font-semibold mb-2'>
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    className='w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#5A3F36] bg-white'
                    placeholder='Your message...'
                  />
                </div>

                <button
                  type='submit'
                  className='w-full bg-[#5A3F36] text-white py-3 rounded-lg font-semibold hover:bg-[#3B2A24] transition-colors'
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section id='newsletter' className='py-20 px-8 bg-[#E8D9C4] text-white'>
        <div className='max-w-2xl mx-auto text-center animate-fade-in'>
          <h2 className='text-4xl font-bold mb-4'>Stay Updated</h2>
          <p className='text-xl mb-8 text-cream/90'>
            Get exclusive deals, new product alerts, and special birthday
            offers!
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className='flex flex-col sm:flex-row gap-4'
          >
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Enter your email'
              required
              className='bg-white flex-1 px-6 py-4 rounded-lg text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-cream/50 transition-all'
            />
            <button
              type='submit'
              className='bg-white text-[#3B2A24] px-8 py-4 rounded-lg font-semibold text-lg hover:bg-[#E8D9C4] transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl'
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
