'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Mountain,
  LayoutDashboard,
  Calendar,
  BookOpen,
  Map,
  MapPin,
  Square,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronDown,
  LogOut,
  User,
  Users,
  Menu,
  X,
  Bell,
  Search,
  Clock,
  Sparkles,
  Star,
  Package,
  Wrench,
  PackageSearch,
  Moon,
  AlertTriangle,
  Waves,
  Radio,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { OrgSettingsProvider } from '@/lib/context/org-settings';

interface DemoUser {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string;
  organizationName: string;
}

// Session timeout in milliseconds (30 minutes)
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
// Warning before timeout (5 minutes before expiry)
const SESSION_WARNING_MS = 5 * 60 * 1000;
// Check interval for session status (1 minute)
const SESSION_CHECK_INTERVAL_MS = 60 * 1000;

// Navigation items with optional role requirements
const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Calendar', href: '/admin/calendar', icon: Calendar },
  { name: 'Bookings', href: '/admin/bookings', icon: BookOpen },
  { name: 'Modifications', href: '/admin/modification-requests', icon: Edit3 },
  { name: 'Refunds', href: '/admin/refunds', icon: RefreshCw },
  { name: 'Check-In Times', href: '/admin/checkin-times', icon: Clock },
  { name: 'Waitlist', href: '/admin/waitlist', icon: Clock },
  { name: 'Flex Time', href: '/admin/flex-time', icon: Clock },
  { name: 'Housekeeping', href: '/admin/housekeeping', icon: Sparkles },
  { name: 'Staff', href: '/admin/staff', icon: Users },
  { name: 'Maintenance', href: '/admin/maintenance', icon: Wrench },
  { name: 'Conditions', href: '/admin/resource-conditions', icon: AlertTriangle },
  { name: 'Lost & Found', href: '/admin/lost-found', icon: PackageSearch },
  { name: 'Quiet Hours', href: '/admin/quiet-hours', icon: Moon },
  { name: 'Resources', href: '/admin/resources', icon: Map },
  { name: 'Property Map', href: '/admin/map', icon: MapPin },
  { name: 'Extras', href: '/admin/extras', icon: Package },
  { name: 'Amenities', href: '/admin/amenities', icon: Waves },
  { name: 'Blocks', href: '/admin/blocks', icon: Square },
  { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { name: 'Reviews', href: '/admin/reviews', icon: Star },
  { name: 'Surveys', href: '/admin/surveys', icon: Star },
  { name: 'Emergency', href: '/admin/communications/emergency', icon: Radio },
  { name: 'Guests', href: '/admin/guests', icon: Users },
  { name: 'Settings', href: '/admin/settings', icon: Settings, requiresAdmin: true },
  { name: 'Help', href: '/admin/help', icon: HelpCircle },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<DemoUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [timeUntilExpiry, setTimeUntilExpiry] = useState<number | null>(null);

  // Function to update last activity and extend session
  const updateActivity = useCallback(() => {
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        const now = Date.now();
        // Extend session on activity
        const newSession = {
          ...session,
          lastActivity: now,
          expiresAt: now + SESSION_TIMEOUT_MS,
        };
        localStorage.setItem('oms-demo-session', JSON.stringify(newSession));
        setShowTimeoutWarning(false);
      } catch {
        // Invalid session
      }
    }
  }, []);

  // Function to handle logout with return URL
  const handleLogoutWithReturnUrl = useCallback((returnUrl?: string) => {
    localStorage.removeItem('oms-demo-session');
    if (returnUrl) {
      router.push(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
    } else {
      router.push('/login');
    }
  }, [router]);

  // Check session validity and expiry
  useEffect(() => {
    const checkSession = () => {
      const sessionStr = localStorage.getItem('oms-demo-session');

      if (!sessionStr) {
        // No session, redirect to login with return URL
        handleLogoutWithReturnUrl(pathname);
        return;
      }

      try {
        const session = JSON.parse(sessionStr);
        const now = Date.now();

        // Check if session has expiresAt (for backward compatibility)
        if (!session.expiresAt) {
          // Add expiry to existing sessions
          session.expiresAt = now + SESSION_TIMEOUT_MS;
          session.lastActivity = now;
          localStorage.setItem('oms-demo-session', JSON.stringify(session));
        }

        // Check if session is expired
        if (now >= session.expiresAt) {
          setShowTimeoutWarning(false);
          handleLogoutWithReturnUrl(pathname);
          return;
        }

        // Check if we should show warning
        const timeLeft = session.expiresAt - now;
        if (timeLeft <= SESSION_WARNING_MS && timeLeft > 0) {
          setShowTimeoutWarning(true);
          setTimeUntilExpiry(Math.ceil(timeLeft / 1000));
        } else {
          setShowTimeoutWarning(false);
          setTimeUntilExpiry(null);
        }

        setUser(session);
      } catch {
        // Invalid session format
        handleLogoutWithReturnUrl(pathname);
      }
    };

    // Initial check
    checkSession();

    // Set up interval to check session regularly
    const intervalId = setInterval(checkSession, SESSION_CHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [pathname, handleLogoutWithReturnUrl]);

  // Update countdown timer every second when warning is shown
  useEffect(() => {
    if (!showTimeoutWarning) return;

    const countdownId = setInterval(() => {
      setTimeUntilExpiry(prev => {
        if (prev === null || prev <= 1) {
          handleLogoutWithReturnUrl(pathname);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownId);
  }, [showTimeoutWarning, pathname, handleLogoutWithReturnUrl]);

  // Track user activity to extend session
  useEffect(() => {
    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];

    // Throttle activity updates (max once per 30 seconds)
    let lastUpdate = 0;
    const throttledUpdate = () => {
      const now = Date.now();
      if (now - lastUpdate > 30000) {
        lastUpdate = now;
        updateActivity();
      }
    };

    activityEvents.forEach(event => {
      window.addEventListener(event, throttledUpdate);
    });

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, throttledUpdate);
      });
    };
  }, [updateActivity]);

  const handleLogout = () => {
    localStorage.removeItem('oms-demo-session');
    router.push('/login');
  };

  // Handle "Stay Logged In" button click
  const handleStayLoggedIn = () => {
    updateActivity();
    setShowTimeoutWarning(false);
    setTimeUntilExpiry(null);
  };

  // Format seconds to mm:ss
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-[#06251c] dark:border-gray-600 dark:border-t-[#c8a75a]"></div>
      </div>
    );
  }

  return (
    <OrgSettingsProvider>
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Session Timeout Warning Modal */}
      {showTimeoutWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Session Expiring Soon
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Your session will expire due to inactivity
                </p>
              </div>
            </div>

            <div className="mb-6 rounded-lg bg-gray-100 p-4 text-center dark:bg-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-300">Time remaining</p>
              <p className="text-3xl font-bold text-[#06251c] dark:text-[#c8a75a]">
                {timeUntilExpiry !== null ? formatTime(timeUntilExpiry) : '--:--'}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleLogoutWithReturnUrl(pathname)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Log Out Now
              </button>
              <button
                onClick={handleStayLoggedIn}
                className="flex-1 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900 dark:hover:bg-[#d4b86a]"
              >
                Stay Logged In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-[#06251c] transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
              <Mountain className="h-6 w-6 text-[#c8a75a]" />
            </div>
            <div className="hidden lg:block">
              <span className="text-sm font-semibold text-white">OMS</span>
              <span className="block text-xs text-gray-300">Admin Panel</span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Organization Selector */}
        <div className="mx-3 mt-4 rounded-lg bg-white/5 p-3">
          <button className="flex w-full items-center justify-between text-left">
            <div>
              <p className="text-sm font-medium text-white">
                {user.organizationName}
              </p>
              <p className="text-xs text-gray-300 capitalize">{user.role}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-300" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3">
          <ul className="space-y-1">
            {navigation
              .filter((item) => {
                // Hide Settings from members (only admin/owner can access)
                if (item.requiresAdmin && user.role === 'member') {
                  return false;
                }
                return true;
              })
              .map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin' && pathname.startsWith(item.href));
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main content area */}
      <div className="lg:pl-64">
        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-800 lg:px-6">
          {/* Left: Menu button and search */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search bookings, resources..."
                className="w-64 rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-[#06251c] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-500 dark:focus:border-[#c8a75a] dark:focus:bg-gray-700 dark:focus:ring-[#c8a75a]"
              />
            </div>
          </div>

          {/* Right: Actions and user menu */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            <button className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#06251c] text-sm font-medium text-white dark:bg-[#c8a75a] dark:text-[#06251c]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left md:block">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>

              {/* Dropdown menu */}
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                    </div>
                    <Link
                      href="/admin/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    {/* Only show Settings for admin/owner roles */}
                    {user.role !== 'member' && (
                      <Link
                        href="/admin/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                    )}
                    <div className="border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
    </OrgSettingsProvider>
  );
}
