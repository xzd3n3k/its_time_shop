import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: "Admin – It's Time", template: "%s – Admin It's Time" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body>{children}</body>
    </html>
  );
}
