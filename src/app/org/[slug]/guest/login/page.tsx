'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, AlertCircle, User, ArrowLeft } from 'lucide-react';
import { getOrganizationBySlug, OrganizationConfig } from '@/lib/data/mock-organizations';
import { loginGuest } from '@/lib/data/guest-accounts-store';
import Link from 'next/link';

export default function GuestLoginPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [config, setConfig] = useState<OrganizationConfig | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const org = getOrganizationBySlug(slug);
    if (org) {
      setConfig(org.config);
    }
  }, [slug]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate brief loading
      await new Promise(resolve => setTimeout(resolve, 500));

      const account = loginGuest(email, password, slug);
      if (account) {
        router.push(`/org/${slug}/guest/dashboard`);
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!config) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-gray-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 shadow-sm"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href={`/org/${slug}`}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back to {config.name}</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <h1 className="font-serif text-lg font-semibold text-white sm:text-xl">
            Guest Login
          </h1>
          <div className="w-24" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl bg-white p-8 shadow-lg">
            {/* Logo and Title */}
            <div className="text-center mb-8">
              <div
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full"
                style={{ backgroundColor: `${config.primaryColor}15` }}
              >
                <User className="h-8 w-8" style={{ color: config.primaryColor }} />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-bold text-gray-900">
                Welcome Back
              </h2>
              <p className="mt-2 text-gray-600">
                Sign in to view your bookings
              </p>
            </div>

            {/* Demo Notice */}
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                <span className="font-medium">Demo Mode:</span> Use{' '}
                <span className="font-mono">returning@example.com</span> / <span className="font-mono">password123</span>
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <div className="relative mt-1">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    autoComplete="email"
                    className="block w-full rounded-lg border border-gray-300 py-3 pl-12 pr-4 shadow-sm transition-colors focus:border-[var(--org-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--org-primary)]/20"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="block w-full rounded-lg border border-gray-300 py-3 pl-12 pr-12 shadow-sm transition-colors focus:border-[var(--org-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--org-primary)]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-70"
                style={{ backgroundColor: config.primaryColor }}
              >
                {isLoading ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* Create Account Link */}
            <div className="mt-6 text-center text-sm text-gray-600">
              <p>
                Don&apos;t have an account?{' '}
                <Link
                  href={`/org/${slug}/book`}
                  className="font-medium hover:underline"
                  style={{ color: config.primaryColor }}
                >
                  Make a booking
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
