import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DocForge - AI Document Generator',
  description: 'Automated PDF, PPTX, and XLSX generation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-gray-50 min-h-screen text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
