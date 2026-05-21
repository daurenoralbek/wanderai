import { Suspense } from 'react';
import Navbar from '@/components/Navbar';
import SignInClient from './SignInClient';

export const dynamic = 'force-dynamic';

export default function SignInPage() {
  return (
    <main className="min-h-screen bg-offwhite flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md">
              <div className="h-12 w-2/3 mx-auto shimmer rounded mb-6" />
              <div className="h-64 shimmer rounded-3xl" />
            </div>
          }
        >
          <SignInClient />
        </Suspense>
      </div>
    </main>
  );
}
