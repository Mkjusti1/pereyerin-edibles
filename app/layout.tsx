import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/app/component/Navbar';
import Footer from '@/app/component/Footer';
import { CartProvider } from '@/app/context/CartContext';

export const metadata: Metadata = {
  title: 'Pereyerin Edibles - Fresh Baked Goods',
  description:
    'Delicious cakes, pastries, and treats delivered fresh to your door',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body>
        <CartProvider>
          <Navbar />
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
