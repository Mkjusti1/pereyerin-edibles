import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(request: Request) {
  try {
    const { name, email, phone, commission_rate } = await request.json();

    // Generate strong random password
    const generatePassword = () => {
      const length = 16;
      const charset =
        'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
      let password = '';
      for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
      }
      return password;
    };

    const autoPassword = generatePassword();

    // Step 1: Create user in Supabase Auth
    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: autoPassword,
        email_confirm: true, // Auto-confirm email
      });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    // Step 2: Create sales rep record
    const { data: salesRep, error: repError } = await supabaseAdmin
      .from('sales_reps')
      .insert({
        name,
        email,
        phone,
        password: autoPassword, // Store for display only
        auth_user_id: authUser.user.id,
        commission_rate,
        status: 'active',
        total_sales: 0,
        total_orders: 0,
      })
      .select()
      .single();

    if (repError) {
      // Rollback: delete auth user if sales rep creation fails
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
      return NextResponse.json({ error: repError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      credentials: {
        email,
        password: autoPassword,
      },
      salesRep,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
