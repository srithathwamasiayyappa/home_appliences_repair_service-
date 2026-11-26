import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import FloatingFeedbackWidget from '@/components/FloatingFeedbackWidget';
import GlobalAuthManager from '@/components/GlobalAuthManager';
import LocationPrompt from '@/components/LocationPrompt';
import StructuredData from '@/components/StructuredData';
import { ToastProvider } from '@/context/ToastContext';
import { SITE_NAME, SITE_URL, DEFAULT_DESCRIPTION } from '@/lib/site';
import { localBusinessJsonLd } from '@/lib/seo';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Same-Day Appliance Repair in Hyderabad`, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    icon: [
      { url: '/logo.png', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  keywords: [
    'home appliance repair hyderabad',
    'doorstep appliance service hyderabad',
    'ac repair hyderabad',
    'refrigerator repair hyderabad',
    'washing machine repair hyderabad',
    'microwave oven repair hyderabad',
    'geyser repair hyderabad',
    'tv repair hyderabad',
  ],
  category: 'home services',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Same-Day Appliance Repair in Hyderabad`,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    locale: 'en_IN',
  },
  twitter: { card: 'summary', title: SITE_NAME, description: DEFAULT_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1E40AF' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body className={`${plusJakartaSans.className} font-sans`} suppressHydrationWarning>
        <ToastProvider>
          <StructuredData data={localBusinessJsonLd()} />
          <Header />
          <main>{children}</main>
          <Footer />
          <WhatsAppFloat />
          <GlobalAuthManager />
        </ToastProvider>
      </body>
    </html>
  );
}
