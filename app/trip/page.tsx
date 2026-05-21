import { Suspense } from 'react';
import TripClient from './TripClient';
import Navbar from '@/components/Navbar';

export const dynamic = 'force-dynamic';

export default function TripPage() {
  return (
    <main className="min-h-screen bg-offwhite">
      <Navbar />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-6 py-10">
            <div className="h-10 w-1/3 shimmer rounded mb-6" />
            <div className="h-64 shimmer rounded-3xl" />
          </div>
        }
      >
        <TripClient />
      </Suspense>
    </main>
  );
}
