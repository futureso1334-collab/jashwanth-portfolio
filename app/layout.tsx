import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const description =
  'Selected work by Jashwanth across product development, backend systems, AI integrations and practical workflow automation.';

export const metadata: Metadata = {
  title: 'Jashwanth — Developer & Technical Builder',
  description,
  openGraph: {
    title: 'Jashwanth — Developer & Technical Builder',
    description,
    type: 'website',
    siteName: 'Jashwanth Portfolio',
  },
  twitter: {
    card: 'summary',
    title: 'Jashwanth — Developer & Technical Builder',
    description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
