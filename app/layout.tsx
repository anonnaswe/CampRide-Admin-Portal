import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CampRide Admin Portal',
  description: 'Centralized Ride-Sharing Administration System',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
