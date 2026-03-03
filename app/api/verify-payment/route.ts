import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  console.log('=== PAYMENT VERIFICATION STARTED ===');

  try {
    const body = await request.json();
    console.log('Request body:', body);

    const { reference, customerInfo, items, totalAmount } = body;
    console.log('Payment reference:', reference);

    // Check if Paystack secret key exists
    const hasSecretKey = !!process.env.PAYSTACK_SECRET_KEY;
    console.log('Paystack secret key exists:', hasSecretKey);

    if (!hasSecretKey) {
      console.error('❌ PAYSTACK_SECRET_KEY is missing!');
      return NextResponse.json(
        {
          success: false,
          error: 'Server configuration error - missing API key',
        },
        { status: 500 }
      );
    }

    console.log('Calling Paystack API...');

    // Verify payment with Paystack
    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    console.log('Paystack response status:', paystackResponse.status);

    const paymentData = await paystackResponse.json();
    console.log('Paystack response data:', paymentData);

    if (!paymentData.status || paymentData.data?.status !== 'success') {
      console.error('❌ Payment verification failed:', paymentData);
      return NextResponse.json(
        {
          success: false,
          error: 'Payment verification failed',
        },
        { status: 400 }
      );
    }

    console.log('✅ Payment verified! Creating order...');

    // Create order in database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name: customerInfo.name,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        customer_address: customerInfo.address,
        items: items,
        total_amount: totalAmount,
        status: 'pending',
        payment_status: 'paid',
        payment_reference: reference,
      })
      .select()
      .single();

    if (orderError) {
      console.error('❌ Error creating order:', orderError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create order: ' + orderError.message,
        },
        { status: 500 }
      );
    }

    console.log('✅ Order created successfully!', order);
    console.log('=== PAYMENT VERIFICATION COMPLETED ===');

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error('❌ CRITICAL ERROR:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
