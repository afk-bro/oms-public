import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Phone, Mail, Clock, ArrowRight, Tent, Anchor, Trees, Sparkles, Tag, Percent } from 'lucide-react';
import { getOrganizationBySlug, getAllOrganizations } from '@/lib/data/mock-organizations';
import { getActivePromotedGaps, getResourceById } from '@/lib/data/mock-data';
import CookieConsent from '@/components/privacy/CookieConsent';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const organizations = getAllOrganizations();
  return organizations.map((org) => ({
    slug: org.slug,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const org = getOrganizationBySlug(slug);

  if (!org) {
    return {
      title: 'Organization Not Found',
    };
  }

  return {
    title: org.config.name,
    description: `Book your ${org.config.labels.resourceSingular.toLowerCase()} at ${org.config.name}`,
  };
}

export default async function OrganizationPage({ params }: Props) {
  const { slug } = await params;
  const org = getOrganizationBySlug(slug);

  if (!org) {
    notFound();
  }

  const { config } = org;

  // Get promoted gap nights for special deals section
  const promotedGaps = getActivePromotedGaps(slug);
  const promotedGapsWithDetails = promotedGaps.map(gap => {
    const resource = getResourceById(gap.resourceId, slug);
    return {
      ...gap,
      resourceName: resource?.name || 'Unknown',
      resourceType: resource?.typeName || 'Unknown',
    };
  }).slice(0, 3); // Show max 3 deals

  // Determine which icon to show based on org type (inferred from labels)
  const OrgIcon = config.labels.resourceSingular.toLowerCase().includes('slip')
    ? Anchor
    : config.labels.resourceSingular.toLowerCase().includes('campsite')
    ? Tent
    : Trees;

  return (
    <div
      className="min-h-screen"
      style={{
        '--org-primary': config.primaryColor,
        '--org-accent': config.accentColor,
      } as React.CSSProperties}
    >
      {/* Hero Section */}
      <header className="relative overflow-hidden bg-gradient-to-br from-[var(--org-primary)] via-[color-mix(in_oklch,var(--org-primary),black_20%)] to-[color-mix(in_oklch,var(--org-primary),black_40%)]">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/pattern.svg')] bg-repeat" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          {/* Logo or Organization Icon */}
          <div className="mb-8 flex justify-center">
            {config.logoUrl ? (
              <div className="relative h-24 w-64">
                <Image
                  src={config.logoUrl}
                  alt={`${config.name} logo`}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            ) : (
              <div className="inline-flex items-center justify-center rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
                <OrgIcon className="h-16 w-16 text-white" strokeWidth={1.5} />
              </div>
            )}
          </div>

          {/* Organization Name */}
          <h1 className="text-center font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {config.name}
          </h1>

          {/* Tagline */}
          <p className="mx-auto mt-6 text-center text-lg leading-relaxed text-white/80 sm:text-xl" style={{ maxWidth: '42rem' }}>
            Book your perfect {config.labels.resourceSingular.toLowerCase()} with our easy online reservation system
          </p>

          {/* CTA Button */}
          <div className="mt-10 flex justify-center">
            <Link
              href={`/org/${slug}/book`}
              className="group inline-flex items-center gap-2 rounded-xl px-8 py-4 text-lg font-semibold shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/30"
              style={{
                backgroundColor: config.accentColor,
                color: config.primaryColor,
              }}
            >
              <Calendar className="h-5 w-5" />
              Start Your {config.labels.bookingSingular}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </header>

      {/* Info Section */}
      <section className="bg-white dark:bg-gray-900 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Check-in Time */}
            <InfoCard
              icon={<Clock className="h-6 w-6" />}
              title={config.labels.checkInLabel}
              value={formatTime(config.checkInTime)}
              primaryColor={config.primaryColor}
            />

            {/* Check-out Time */}
            <InfoCard
              icon={<Clock className="h-6 w-6" />}
              title={config.labels.checkOutLabel}
              value={formatTime(config.checkOutTime)}
              primaryColor={config.primaryColor}
            />

            {/* Contact */}
            {config.phone && (
              <InfoCard
                icon={<Phone className="h-6 w-6" />}
                title="Phone"
                value={config.phone}
                primaryColor={config.primaryColor}
                href={`tel:${config.phone.replace(/\D/g, '')}`}
              />
            )}

            {/* Email */}
            {config.email && (
              <InfoCard
                icon={<Mail className="h-6 w-6" />}
                title="Email"
                value={config.email}
                primaryColor={config.primaryColor}
                href={`mailto:${config.email}`}
              />
            )}
          </div>

          {/* Address */}
          {config.address && (
            <div className="mt-12 flex justify-center">
              <div className="inline-flex items-center gap-3 rounded-full bg-gray-100 dark:bg-gray-800 px-6 py-3 text-gray-700 dark:text-gray-300">
                <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                <span>{config.address}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Special Deals Section - Shows promoted gap nights */}
      {promotedGapsWithDetails.length > 0 && (
        <section className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 dark:bg-orange-900/50 px-4 py-1.5 text-sm font-medium text-orange-700 dark:text-orange-300 mb-4">
                <Sparkles className="h-4 w-4" />
                Limited Time Deals
              </div>
              <h2 className="font-serif text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Special Offers
              </h2>
              <p className="mx-auto mt-4 text-lg text-gray-600 dark:text-gray-300" style={{ maxWidth: '36rem' }}>
                Save on these last-minute {config.labels.resourcePlural.toLowerCase()} with exclusive discounts!
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {promotedGapsWithDetails.map((deal) => (
                <div
                  key={deal.id}
                  className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow"
                >
                  {/* Discount Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    <div className="flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1 text-sm font-bold text-white shadow-lg">
                      <Percent className="h-3.5 w-3.5" />
                      {deal.discountPercent}% OFF
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className="rounded-lg p-2.5"
                        style={{ backgroundColor: `${config.primaryColor}20` }}
                      >
                        <Tag className="h-5 w-5" style={{ color: config.primaryColor }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {deal.resourceName}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {deal.resourceType}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-4">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(deal.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(deal.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold" style={{ color: config.primaryColor }}>
                        ${deal.discountedPrice}
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        ${deal.originalPrice}
                      </span>
                      <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                        Save ${(deal.originalPrice - deal.discountedPrice).toFixed(0)}
                      </span>
                    </div>

                    <Link
                      href={`/org/${slug}/book?deal=${deal.id}&resource=${deal.resourceId}&start=${new Date(deal.startDate).toISOString().split('T')[0]}&end=${new Date(deal.endDate).toISOString().split('T')[0]}`}
                      className="block w-full text-center rounded-lg px-4 py-2.5 font-medium text-white transition-colors hover:opacity-90"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      Book This Deal
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features/Benefits Section */}
      <section className="bg-gray-50 dark:bg-gray-800 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Why Book With Us?
          </h2>
          <p className="mx-auto mt-4 text-center text-lg text-gray-600 dark:text-gray-300" style={{ maxWidth: '42rem' }}>
            Experience the best {config.labels.resourcePlural.toLowerCase()} with our premium amenities and services.
          </p>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Easy Online Booking"
              description={`Reserve your ${config.labels.resourceSingular.toLowerCase()} in just a few clicks with our intuitive booking system.`}
              primaryColor={config.primaryColor}
            />
            <FeatureCard
              title="Instant Confirmation"
              description="Get your confirmation immediately after booking, with all the details you need."
              primaryColor={config.primaryColor}
            />
            <FeatureCard
              title="Flexible Options"
              description={`Choose from our variety of ${config.labels.resourcePlural.toLowerCase()} to find the perfect fit for your needs.`}
              primaryColor={config.primaryColor}
            />
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section
        className="py-16 sm:py-24"
        style={{ backgroundColor: config.primaryColor }}
      >
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
            Ready to Book Your {config.labels.resourceSingular}?
          </h2>
          <p className="mx-auto mt-4 text-lg text-white/80" style={{ maxWidth: '36rem' }}>
            Start your {config.labels.bookingSingular.toLowerCase()} today and secure your spot.
          </p>
          <div className="mt-8">
            <Link
              href={`/org/${slug}/book`}
              className="inline-flex items-center gap-2 rounded-xl px-8 py-4 text-lg font-semibold shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/30"
              style={{
                backgroundColor: config.accentColor,
                color: config.primaryColor,
              }}
            >
              Book Now
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-400 sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} {config.name}. All rights reserved.</p>
          <p className="mt-2">Powered by OMS</p>
        </div>
      </footer>

      {/* Cookie Consent Banner */}
      <CookieConsent
        message="We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies."
      />
    </div>
  );
}

function InfoCard({
  icon,
  title,
  value,
  primaryColor,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  primaryColor: string;
  href?: string;
}) {
  const content = (
    <div className="flex flex-col items-center rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm transition-shadow hover:shadow-md dark:shadow-gray-900/50">
      <div
        className="mb-3 inline-flex rounded-lg p-3"
        style={{ backgroundColor: `${primaryColor}15` }}
      >
        <span style={{ color: primaryColor }}>{icon}</span>
      </div>
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
      <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">{value}</p>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block">
        {content}
      </a>
    );
  }

  return content;
}

function FeatureCard({
  title,
  description,
  primaryColor,
}: {
  title: string;
  description: string;
  primaryColor: string;
}) {
  return (
    <div className="rounded-xl bg-white dark:bg-gray-900 p-6 shadow-sm dark:shadow-gray-900/50">
      <div
        className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg text-white"
        style={{ backgroundColor: primaryColor }}
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h3 className="font-serif text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
      <p className="mt-2 text-gray-600 dark:text-gray-300">{description}</p>
    </div>
  );
}

function formatTime(time: string): string {
  const parts = time.split(':').map(Number);
  const hours = parts[0] ?? 0;
  const minutes = parts[1] ?? 0;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}
