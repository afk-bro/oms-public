'use client';

import { useState, useEffect } from 'react';
import { X, Cookie, ExternalLink, Check } from 'lucide-react';

interface CookieConsentProps {
  message?: string;
  cookiePolicyUrl?: string;
  privacyPolicyUrl?: string;
  onAccept?: () => void;
  onDecline?: () => void;
}

export default function CookieConsent({
  message = 'We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.',
  cookiePolicyUrl,
  privacyPolicyUrl,
  onAccept,
  onDecline,
}: CookieConsentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Check if consent has already been given
    const consent = localStorage.getItem('oms-cookie-consent');
    if (!consent) {
      // Delay showing the banner slightly for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
        // Trigger animation
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  const handleAccept = () => {
    localStorage.setItem('oms-cookie-consent', JSON.stringify({
      accepted: true,
      timestamp: new Date().toISOString(),
    }));
    setIsAnimating(false);
    setTimeout(() => {
      setIsVisible(false);
    }, 300);
    onAccept?.();
  };

  const handleDecline = () => {
    localStorage.setItem('oms-cookie-consent', JSON.stringify({
      accepted: false,
      timestamp: new Date().toISOString(),
    }));
    setIsAnimating(false);
    setTimeout(() => {
      setIsVisible(false);
    }, 300);
    onDecline?.();
  };

  const handleClose = () => {
    // Dismiss without storing preference - will show again next visit
    setIsAnimating(false);
    setTimeout(() => {
      setIsVisible(false);
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 p-4 transition-transform duration-300 ease-out ${
        isAnimating ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
          <div className="flex items-start gap-4">
            {/* Cookie Icon */}
            <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex-shrink-0">
              <Cookie className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
                    <Cookie className="w-5 h-5 sm:hidden text-amber-600 dark:text-amber-400" />
                    Cookie Notice
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {message}
                  </p>

                  {/* Policy Links */}
                  {(cookiePolicyUrl || privacyPolicyUrl) && (
                    <div className="flex flex-wrap gap-4 mb-4 text-sm">
                      {cookiePolicyUrl && (
                        <a
                          href={cookiePolicyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#06251c] dark:text-[#d4a574] hover:underline"
                        >
                          Cookie Policy
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {privacyPolicyUrl && (
                        <a
                          href={privacyPolicyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#06251c] dark:text-[#d4a574] hover:underline"
                        >
                          Privacy Policy
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Close Button (Mobile) */}
                <button
                  onClick={handleClose}
                  className="sm:hidden p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label="Dismiss"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleAccept}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#06251c] text-white text-sm font-medium rounded-lg hover:bg-[#06251c]/90 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  Accept All Cookies
                </button>
                <button
                  onClick={handleDecline}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Essential Only
                </button>
                <button
                  onClick={handleClose}
                  className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-gray-500 dark:text-gray-400 text-sm font-medium hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
