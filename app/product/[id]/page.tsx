import { createClient } from '@/lib/supabaseClient';
import AddToCartButton from '@/app/component/AddToCartButton';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const supabase = createClient();

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (!product || error) {
    return (
      <div className='min-h-screen bg-cream p-8'>
        <div className='max-w-2xl mx-auto text-center py-20'>
          <div className='text-6xl mb-4'>😕</div>
          <h1 className='text-3xl font-bold text-gray-800 mb-4'>
            Product Not Found
          </h1>
          <p className='text-gray-600 mb-8'>
            Sorry, we couldn't find the product you're looking for.
          </p>
          <a
            href='/'
            className='inline-block bg-[#5A3F36] text-white px-8 py-4 rounded-lg hover:bg-[#3B2A24] transition-colors font-semibold'
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-cream p-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='grid md:grid-cols-2 gap-10'>
          {/* Product Image */}
          <div>
            <img
              src={product.image_url}
              alt={product.name}
              className='w-full h-96 object-cover rounded-xl shadow-lg'
            />
          </div>

          {/* Product Details */}
          <div className='flex flex-col justify-between'>
            <div>
              <h1 className='text-4xl font-bold text-[#3B2A24] mb-4'>
                {product.name}
              </h1>

              <div className='flex items-center gap-4 mb-6'>
                <p className='text-3xl font-bold text-[#5A3F36]'>
                  ₦{product.price.toLocaleString()}
                </p>
                <span className='bg-[#E8D9C4] text-[#3B2A24] px-3 py-1 rounded-full text-sm font-semibold'>
                  {product.category}
                </span>
              </div>

              {product.description && (
                <div className='mb-6'>
                  <h2 className='text-xl font-semibold text-gray-800 mb-2'>
                    Description
                  </h2>
                  <p className='text-gray-600 leading-relaxed'>
                    {product.description}
                  </p>
                </div>
              )}

              <div className='mb-6'>
                <h2 className='text-xl font-semibold text-gray-800 mb-2'>
                  Availability
                </h2>
                <p className='text-gray-600'>
                  {product.stock > 0 ? (
                    <span className='text-green-600 font-semibold'>
                      ✅ In Stock ({product.stock} available)
                    </span>
                  ) : (
                    <span className='text-red-600 font-semibold'>
                      ❌ Out of Stock
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className='mt-8'>
              <AddToCartButton product={product} />

              <a
                href='/'
                className='block w-full text-center mt-4 text-[#5A3F36] hover:text-[#3B2A24] font-semibold transition-colors'
              >
                ← Continue Shopping
              </a>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className='mt-12 grid md:grid-cols-3 gap-6'>
          <div className='bg-white rounded-xl shadow-lg p-6 text-center'>
            <span className='text-4xl mb-3 block'>🚚</span>
            <h3 className='font-bold text-gray-800 mb-2'>Fast Delivery</h3>
            <p className='text-sm text-gray-600'>
              Same-day delivery available within Lagos
            </p>
          </div>

          <div className='bg-white rounded-xl shadow-lg p-6 text-center'>
            <span className='text-4xl mb-3 block'>🌾</span>
            <h3 className='font-bold text-gray-800 mb-2'>Fresh Ingredients</h3>
            <p className='text-sm text-gray-600'>
              Only the finest quality ingredients
            </p>
          </div>

          <div className='bg-white rounded-xl shadow-lg p-6 text-center'>
            <span className='text-4xl mb-3 block'>💯</span>
            <h3 className='font-bold text-gray-800 mb-2'>Quality Guaranteed</h3>
            <p className='text-sm text-gray-600'>Love it or your money back</p>
          </div>
        </div>
      </div>
    </div>
  );
}
