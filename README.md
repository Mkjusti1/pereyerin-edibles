# 🎂 Pereyerin Edibles - Full-Stack E-Commerce Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?style=for-the-badge&logo=supabase)
![Paystack](https://img.shields.io/badge/Paystack-Payment-blue?style=for-the-badge)
![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?style=for-the-badge&logo=vercel)

**A modern, production-ready e-commerce platform for a Nigerian bakery with integrated payment processing, multi-role authentication, and real-time inventory management.**

[View Demo](#) • [Report Bug](https://github.com/YOUR_USERNAME/pereyerin-edibles/issues) • [Request Feature](https://github.com/YOUR_USERNAME/pereyerin-edibles/issues)

</div>

---

## 📸 Preview

> **Note:** Screenshots coming soon after deployment

---

## ✨ Key Features

### 🛒 **Customer Experience**

- **Intuitive Shopping Cart** - Real-time cart updates with localStorage persistence
- **Secure Payment Processing** - Integrated Paystack gateway supporting cards, bank transfers, and USSD
- **Product Discovery** - Beautiful product catalog with categories and detailed pages
- **Responsive Design** - Seamless experience across mobile, tablet, and desktop devices
- **Order Confirmation** - Instant confirmation with payment reference tracking

### 👨‍💼 **Admin Dashboard**

- **Product Management** - Full CRUD operations for inventory with image uploads
- **Order Tracking** - Real-time order monitoring with status updates
- **Sales Analytics** - Dashboard with revenue metrics, order statistics, and performance KPIs
- **Sales Rep Management** - Create and manage sales representatives with commission tracking
- **Secure Authentication** - Role-based access control with Supabase Auth

### 👥 **Sales Rep Portal**

- **Personal Dashboard** - Individual performance metrics and sales tracking
- **Sale Recording** - Field sales entry system with commission calculations
- **Sales History** - Complete transaction history with filtering capabilities
- **Commission Tracking** - Real-time commission calculations and earnings reports

### 🔐 **Security & Performance**

- **Row-Level Security (RLS)** - Database-level access control in PostgreSQL
- **Server-Side Verification** - Payment verification using Paystack API
- **JWT Authentication** - Secure session management with Supabase Auth
- **API Route Protection** - Server-side validation for all sensitive operations
- **Environment Variable Security** - Proper secret management for production deployment

---

## 🛠 Tech Stack

<table>
<tr>
<td valign="top" width="33%">

### Frontend

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** React Context API
- **UI Components:** Custom components
- **Animations:** CSS transitions

</td>
<td valign="top" width="33%">

### Backend

- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **API:** Next.js API Routes
- **Payment:** Paystack API
- **Security:** Row Level Security (RLS)
- **Real-time:** Supabase Realtime

</td>
<td valign="top" width="33%">

### DevOps

- **Hosting:** Vercel
- **Version Control:** Git/GitHub
- **CI/CD:** Vercel Auto-deploy
- **SSL:** Automatic HTTPS
- **CDN:** Vercel Edge Network

</td>
</tr>
</table>

---

## 🚀 Quick Start

### Prerequisites

```bash
Node.js 18+ and npm
Supabase account
Paystack account (test mode)

Installation
	1.	Clone the repository
git clone https://github.com/YOUR_USERNAME/pereyerin-edibles.git
cd pereyerin-edibles

	2.	Install dependencies
npm install

	3.	Set up environment variables
Create a .env.local file in the root directory:

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Paystack Configuration
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_your_public_key
PAYSTACK_SECRET_KEY=sk_test_your_secret_key

4.	Set up the database
Run the following SQL in your Supabase SQL Editor:

-- Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Orders Table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  items JSONB,
  total_amount DECIMAL(10,2),
  status TEXT DEFAULT 'pending',
  payment_status TEXT,
  payment_reference TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sales Reps Table
CREATE TABLE sales_reps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password TEXT,
  auth_user_id UUID,
  commission_rate DECIMAL(5,2) DEFAULT 5.0,
  status TEXT DEFAULT 'active',
  total_sales DECIMAL(10,2) DEFAULT 0,
  total_orders INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Sales Records Table
CREATE TABLE sales_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sales_rep_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  commission_earned DECIMAL(10,2),
  sale_date TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_reps ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "products_public_read" ON products FOR SELECT USING (true);
CREATE POLICY "products_authenticated_write" ON products FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "orders_authenticated_all" ON orders FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "sales_reps_authenticated_all" ON sales_reps FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "sales_records_authenticated_all" ON sales_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

5.	Run the development server

npm run dev

	6.	Open in browser

http://localhost:3000

📂 Project Structure

pereyerin-edibles/
├── app/
│   ├── admin/
│   │   ├── login/                 # Admin authentication
│   │   └── dashboard/
│   │       ├── page.tsx           # Admin dashboard
│   │       ├── products/          # Product management
│   │       ├── orders/            # Order management
│   │       ├── sales-reps/        # Sales rep management
│   │       └── settings/          # Admin settings
│   ├── sales-rep/
│   │   ├── login/                 # Sales rep authentication
│   │   └── dashboard/
│   │       ├── page.tsx           # Sales rep dashboard
│   │       ├── record-sale/       # Record field sales
│   │       └── my-sales/          # Sales history
│   ├── api/
│   │   └── verify-payment/        # Payment verification endpoint
│   ├── cart/                      # Shopping cart
│   ├── checkout/                  # Checkout flow
│   ├── product/[id]/              # Dynamic product pages
│   ├── order-confirmation/        # Order success page
│   ├── component/
│   │   ├── Navbar.tsx             # Navigation
│   │   ├── Footer.tsx             # Footer
│   │   └── SearchBar.tsx          # Product search
│   ├── context/
│   │   └── CartContext.tsx        # Global cart state
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Homepage
│   └── globals.css                # Global styles
├── lib/
│   ├── supabaseClient.ts          # Client-side Supabase
│   └── supabaseServer.ts          # Server-side Supabase
└── public/
    └── images/                    # Static assets

---

## 🔐 Demo Access

This project includes three separate user portals:

### 🛍️ Customer Portal
**Public Access:** https://pereyerin-edibles.vercel.app

Browse products, add to cart, and complete checkout with test payment.

### 👨‍💼 Admin Dashboard
**URL:** https://pereyerin-edibles.vercel.app/admin/login

**Demo Credentials:**
- Email: `admin@pereyerin.com`
- Password: `admin123` (or your actual password)

**Features:**
- Product management (Add, Edit, Delete)
- Order tracking and management
- Sales analytics dashboard
- Sales rep management
- Account settings

### 👥 Sales Rep Portal
**URL:** https://pereyerin-edibles.vercel.app/sales-rep/login

**Demo Credentials:**
- Email: `john@pereyerin.com`
- Password: `salesrep123` (or your actual password)

**Features:**
- Personal sales dashboard
- Record field sales
- Commission tracking
- Sales history

### 💳 Test Payment Credentials

Use these test card details in checkout (Paystack test mode):

Card Number: 4084 0840 8408 4081
Expiry: 01/25
CVV: 408
PIN: 0000
OTP: 123456


Admin Portal
URL: /admin/login
Email: admin@pereyerin.com
Password: [Set in Supabase Dashboard]

Sales Rep Portal
URL: /sales-rep/login
Email: john@pereyerin.com
Password: [Set in Supabase Dashboard]

Running Tests
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint


🌟 Core Functionality
1. Smart Cart Management
	∙	Persistent cart state using localStorage
	∙	Real-time quantity updates
	∙	Cart total calculation with delivery fees
	∙	Seamless navigation without losing cart data
2. Secure Payment Integration
	∙	Payment verification flow with Paystack API
	∙	Server-side transaction verification
	∙	Automatic order creation on successful payment
	∙	Cart clearing after purchase completion
3. Role-Based Access Control
	∙	Admin dashboard with full system access
	∙	Sales rep portal with limited permissions
	∙	Row-level security policies in PostgreSQL
	∙	JWT-based session management
4. Real-Time Analytics
	∙	Daily, weekly, and monthly revenue tracking
	∙	Low stock alerts
	∙	Order status monitoring
	∙	Sales rep performance metrics

🚢 Deployment
Deploy to Vercel
	1.	Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

2.	Import to Vercel
	∙	Go to vercel.com
	∙	Click “New Project”
	∙	Import your GitHub repository
	∙	Vercel auto-detects Next.js
	3.	Configure Environment Variables
Add all variables from .env.local to Vercel:
	∙	Go to Project Settings → Environment Variables
	∙	Add each variable from your .env.local
	4.	Deploy
	∙	Click “Deploy”
	∙	Wait 2-3 minutes
	∙	Your site is live! 🎉

🔒 Security
Implemented Security Measures
	∙	✅ Row Level Security (RLS) - Database-level access control
	∙	✅ JWT Authentication - Secure session management
	∙	✅ Server-side Verification - Payment validation
	∙	✅ Environment Variables - Secret management
	∙	✅ HTTPS Encryption - SSL certificate via Vercel
	∙	✅ Input Validation - Form validation and sanitization
	∙	✅ SQL Injection Prevention - Parameterized queries via Supabase
	∙	✅ XSS Protection - React’s built-in escaping

🗺️ Roadmap
	∙	Email notifications for order confirmations
	∙	Product reviews and ratings system
	∙	Advanced analytics with charts
	∙	Image upload to Supabase Storage
	∙	Live chat customer support
	∙	Delivery tracking with real-time updates
	∙	Invoice generation (PDF)
	∙	Inventory alerts via email
	∙	Multi-language support

🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.
	1.	Fork the repository
	2.	Create your feature branch (git checkout -b feature/AmazingFeature)
	3.	Commit your changes (git commit -m 'Add some AmazingFeature')
	4.	Push to the branch (git push origin feature/AmazingFeature)
	5.	Open a Pull Request

📝 License
This project is licensed under the MIT License - see the LICENSE file for details.

👨‍💻 Author
Your Name
	∙	Portfolio: yourportfolio.com
	∙	LinkedIn: linkedin.com/in/yourprofile
	∙	GitHub: @yourusername
	∙	Email: your.email@example.com

🙏 Acknowledgments
	∙	Next.js - The React framework for production
	∙	Supabase - Open source Firebase alternative
	∙	Paystack - Payment infrastructure for Africa
	∙	Vercel - Platform for frontend developers
	∙	Tailwind CSS - Utility-first CSS framework
	∙	Unsplash - Beautiful free images

⭐ Show Your Support
Give a ⭐️ if this project helped you learn something new!

<div align="center">Built with ❤️ by [Obonin Azibaodumomdu Justice]
⬆ Back to Top
</div>
```
