'use client';

import Link from 'next/link';
import { Mountain, Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#06251c]">
          <Mountain className="h-7 w-7 text-[#c8a75a]" />
        </div>
        <span className="text-xl font-semibold text-gray-900">OMS</span>
      </div>

      {/* 404 Illustration */}
      <div className="mb-6 text-center">
        <div className="mb-4 text-8xl font-bold text-[#06251c]">404</div>
        <h1 className="mb-2 text-2xl font-semibold text-gray-900">
          Page Not Found
        </h1>
        <p className="max-w-md text-gray-600">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been
          moved, deleted, or never existed.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#06251c]/90"
        >
          <Home className="h-4 w-4" />
          Go to Dashboard
        </Link>
        <button
          onClick={() => history.back()}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </button>
      </div>

      {/* Quick Links */}
      <div className="mt-12 text-center">
        <p className="mb-4 text-sm font-medium text-gray-700">
          Looking for something specific?
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/admin/calendar"
            className="rounded-lg bg-white px-4 py-2 text-sm text-gray-600 shadow-sm ring-1 ring-gray-200 transition-colors hover:bg-gray-50"
          >
            Calendar
          </Link>
          <Link
            href="/admin/bookings"
            className="rounded-lg bg-white px-4 py-2 text-sm text-gray-600 shadow-sm ring-1 ring-gray-200 transition-colors hover:bg-gray-50"
          >
            Bookings
          </Link>
          <Link
            href="/admin/resources"
            className="rounded-lg bg-white px-4 py-2 text-sm text-gray-600 shadow-sm ring-1 ring-gray-200 transition-colors hover:bg-gray-50"
          >
            Resources
          </Link>
          <Link
            href="/admin/settings"
            className="rounded-lg bg-white px-4 py-2 text-sm text-gray-600 shadow-sm ring-1 ring-gray-200 transition-colors hover:bg-gray-50"
          >
            Settings
          </Link>
        </div>
      </div>

      {/* Help Search */}
      <div className="mt-8 w-full max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search for help..."
            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
          />
        </div>
      </div>
    </div>
  );
}
