import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 text-white">
      <div className="container mx-auto px-4 text-center">
        {/* Logo/Brand */}
        <div className="mb-8">
          <h1 className="font-serif text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl">
            Outdoor Management System
          </h1>
          <p className="mt-4 text-lg text-primary-200 md:text-xl">
            Resource booking platform for campgrounds, RV parks, marinas, and
            more
          </p>
        </div>

        {/* Quick Links */}
        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-accent-500 px-8 py-3 font-medium text-primary-950 transition-colors hover:bg-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2 focus:ring-offset-primary-900"
          >
            Admin Login
          </Link>
          <Link
            href="/org/demo/book"
            className="inline-flex items-center justify-center rounded-lg border border-primary-400 bg-transparent px-8 py-3 font-medium text-primary-100 transition-colors hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-primary-900"
          >
            Demo Booking
          </Link>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid gap-8 md:grid-cols-3">
          <FeatureCard
            title="Multi-Tenant"
            description="Single deployment supports multiple organizations with isolated data and per-org configuration."
            icon={
              <svg
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
          />
          <FeatureCard
            title="Calendar-First"
            description="Visual calendar interface with drag-drop booking management and resource assignment."
            icon={
              <svg
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
          <FeatureCard
            title="Domain Neutral"
            description="Configurable labels adapt to any outdoor operation without code changes."
            icon={
              <svg
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
          />
        </div>

        {/* Footer */}
        <footer className="mt-20 text-sm text-primary-400">
          <p>
            Built with Next.js, Supabase, and Stripe
          </p>
        </footer>
      </div>
    </main>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-primary-700 bg-primary-800/50 p-6 text-left backdrop-blur-sm transition-colors hover:border-primary-600 hover:bg-primary-800">
      <div className="mb-4 inline-flex rounded-lg bg-primary-700/50 p-3 text-accent-400">
        {icon}
      </div>
      <h3 className="font-serif text-xl font-semibold text-primary-100">
        {title}
      </h3>
      <p className="mt-2 text-sm text-primary-300">{description}</p>
    </div>
  );
}
