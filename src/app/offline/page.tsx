'use client';

import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#06251c] to-[#0a3d2e] px-4">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10 backdrop-blur">
            <WifiOff className="h-10 w-10 text-[#c8a75a]" />
          </div>
        </div>

        <h1 className="mb-4 font-serif text-3xl font-bold text-white">
          You&apos;re Offline
        </h1>

        <p className="mb-8 max-w-md text-gray-300">
          It looks like you&apos;ve lost your internet connection. Some features may
          be unavailable until you&apos;re back online.
        </p>

        <button
          onClick={handleRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-[#c8a75a] px-6 py-3 font-medium text-[#06251c] transition-colors hover:bg-[#d4b76b]"
        >
          <RefreshCw className="h-5 w-5" />
          Try Again
        </button>

        <div className="mt-8 text-sm text-gray-400">
          <p>Cached pages may still be available</p>
        </div>
      </div>
    </div>
  );
}
