'use client';

// Access Code Store - manages gate/entry access codes for bookings

export type AccessCodeFormat = 'numeric' | 'alphanumeric' | 'custom';
export type AccessCodeStatus = 'pending' | 'active' | 'expired' | 'revoked';

export interface AccessCode {
  id: string;
  bookingId: string;
  confirmationNumber: string;
  organizationSlug: string;
  code: string;
  status: AccessCodeStatus;
  validFrom: string; // ISO date string (check-in date/time)
  validUntil: string; // ISO date string (check-out date/time)
  activatedAt?: string;
  deactivatedAt?: string;
  usageCount: number;
  lastUsedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccessCodeUsageLog {
  id: string;
  accessCodeId: string;
  code: string;
  confirmationNumber: string;
  organizationSlug: string;
  usedAt: string;
  gateId?: string;
  gateName?: string;
  success: boolean;
  failureReason?: string;
}

export interface AccessCodeSettings {
  organizationSlug: string;
  enabled: boolean;
  codeFormat: AccessCodeFormat;
  codeLength: number;
  customPattern?: string; // For custom format, e.g., "XXX-999"
  validityStartOffset: number; // Hours before check-in to activate (-2 = 2 hours early)
  validityEndOffset: number; // Hours after check-out to keep active (2 = 2 hours grace)
  maxUsagePerDay: number | null; // null = unlimited
  includeInConfirmationEmail: boolean;
  showInGuestPortal: boolean;
  requireCheckInActivation: boolean; // Only activate after check-in
  gateIntegration: {
    enabled: boolean;
    provider: 'manual' | 'api';
    apiEndpoint?: string;
    apiKey?: string;
    gateIds: string[];
  };
  notifyOnCodeGeneration: boolean;
  notifyOnCodeUsage: boolean;
  regenerationAllowed: boolean;
  policyText: string;
}

const ACCESS_CODE_SETTINGS_KEY = 'oms_access_code_settings';
const ACCESS_CODES_KEY = 'oms_access_codes';
const ACCESS_CODE_USAGE_KEY = 'oms_access_code_usage';

function generateCode(format: AccessCodeFormat, length: number, customPattern?: string): string {
  const numbers = '0123456789';
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Excluding confusing chars I, O
  const alphanumeric = numbers + letters;

  if (format === 'custom' && customPattern) {
    // Parse custom pattern: X = letter, 9 = number, - = literal dash
    return customPattern.split('').map(char => {
      if (char === 'X') return letters[Math.floor(Math.random() * letters.length)];
      if (char === '9') return numbers[Math.floor(Math.random() * numbers.length)];
      return char;
    }).join('');
  }

  const charset = format === 'numeric' ? numbers : alphanumeric;
  let code = '';
  for (let i = 0; i < length; i++) {
    code += charset[Math.floor(Math.random() * charset.length)];
  }
  return code;
}

function getDefaultAccessCodeSettings(): AccessCodeSettings[] {
  return [
    {
      organizationSlug: 'demo-campground',
      enabled: true,
      codeFormat: 'numeric',
      codeLength: 6,
      validityStartOffset: -2, // Active 2 hours before check-in
      validityEndOffset: 2, // Active 2 hours after check-out
      maxUsagePerDay: null,
      includeInConfirmationEmail: true,
      showInGuestPortal: true,
      requireCheckInActivation: false,
      gateIntegration: {
        enabled: false,
        provider: 'manual',
        gateIds: ['main-gate', 'pool-gate'],
      },
      notifyOnCodeGeneration: true,
      notifyOnCodeUsage: false,
      regenerationAllowed: true,
      policyText: `Gate Access Code Policy:
• Your unique access code will be provided in your confirmation email
• The code becomes active 2 hours before your check-in time
• The code will expire 2 hours after your check-out time
• Do not share your code with others
• Lost codes can be regenerated from your guest portal
• Contact the office if you have any issues with gate access`,
    },
  ];
}

function getDefaultAccessCodes(): AccessCode[] {
  const now = new Date();
  const checkIn = new Date(now);
  checkIn.setDate(checkIn.getDate() + 1);
  checkIn.setHours(15, 0, 0, 0);

  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 3);
  checkOut.setHours(11, 0, 0, 0);

  return [
    {
      id: 'access-1',
      bookingId: 'booking-1',
      confirmationNumber: 'BK-2026-001',
      organizationSlug: 'demo-campground',
      code: '582741',
      status: 'active',
      validFrom: checkIn.toISOString(),
      validUntil: checkOut.toISOString(),
      activatedAt: checkIn.toISOString(),
      usageCount: 3,
      lastUsedAt: new Date().toISOString(),
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'access-2',
      bookingId: 'booking-2',
      confirmationNumber: 'BK-2026-002',
      organizationSlug: 'demo-campground',
      code: '193846',
      status: 'pending',
      validFrom: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      validUntil: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

function getDefaultUsageLogs(): AccessCodeUsageLog[] {
  return [
    {
      id: 'usage-1',
      accessCodeId: 'access-1',
      code: '582741',
      confirmationNumber: 'BK-2026-001',
      organizationSlug: 'demo-campground',
      usedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      gateId: 'main-gate',
      gateName: 'Main Entrance',
      success: true,
    },
    {
      id: 'usage-2',
      accessCodeId: 'access-1',
      code: '582741',
      confirmationNumber: 'BK-2026-001',
      organizationSlug: 'demo-campground',
      usedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      gateId: 'pool-gate',
      gateName: 'Pool Area',
      success: true,
    },
    {
      id: 'usage-3',
      accessCodeId: 'access-1',
      code: '582741',
      confirmationNumber: 'BK-2026-001',
      organizationSlug: 'demo-campground',
      usedAt: new Date().toISOString(),
      gateId: 'main-gate',
      gateName: 'Main Entrance',
      success: true,
    },
  ];
}

// ============================================
// SETTINGS MANAGEMENT
// ============================================

export function getAccessCodeSettings(organizationSlug: string): AccessCodeSettings | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultAccessCodeSettings();
    return defaults.find(s => s.organizationSlug === organizationSlug) || null;
  }

  const stored = localStorage.getItem(ACCESS_CODE_SETTINGS_KEY);
  let settings: AccessCodeSettings[];

  if (!stored) {
    settings = getDefaultAccessCodeSettings();
    localStorage.setItem(ACCESS_CODE_SETTINGS_KEY, JSON.stringify(settings));
  } else {
    try {
      settings = JSON.parse(stored);
    } catch {
      settings = getDefaultAccessCodeSettings();
    }
  }

  return settings.find(s => s.organizationSlug === organizationSlug) || null;
}

export function updateAccessCodeSettings(
  organizationSlug: string,
  updates: Partial<AccessCodeSettings>
): AccessCodeSettings {
  const stored = localStorage.getItem(ACCESS_CODE_SETTINGS_KEY);
  let settings: AccessCodeSettings[];

  try {
    settings = stored ? JSON.parse(stored) : getDefaultAccessCodeSettings();
  } catch {
    settings = getDefaultAccessCodeSettings();
  }

  const index = settings.findIndex(s => s.organizationSlug === organizationSlug);

  if (index >= 0) {
    const existing = settings[index];
    if (!existing) throw new Error('Settings not found');
    settings[index] = { ...existing, ...updates };
  } else {
    settings.push({
      organizationSlug,
      enabled: false,
      codeFormat: 'numeric',
      codeLength: 6,
      validityStartOffset: -2,
      validityEndOffset: 2,
      maxUsagePerDay: null,
      includeInConfirmationEmail: true,
      showInGuestPortal: true,
      requireCheckInActivation: false,
      gateIntegration: {
        enabled: false,
        provider: 'manual',
        gateIds: [],
      },
      notifyOnCodeGeneration: true,
      notifyOnCodeUsage: false,
      regenerationAllowed: true,
      policyText: '',
      ...updates,
    });
  }

  localStorage.setItem(ACCESS_CODE_SETTINGS_KEY, JSON.stringify(settings));
  return settings.find(s => s.organizationSlug === organizationSlug)!;
}

// ============================================
// ACCESS CODE MANAGEMENT
// ============================================

export function getAccessCode(confirmationNumber: string): AccessCode | null {
  if (typeof window === 'undefined') {
    const defaults = getDefaultAccessCodes();
    return defaults.find(c => c.confirmationNumber === confirmationNumber) || null;
  }

  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  if (!stored) {
    codes = getDefaultAccessCodes();
    localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  } else {
    try {
      codes = JSON.parse(stored);
    } catch {
      codes = getDefaultAccessCodes();
    }
  }

  return codes.find(c => c.confirmationNumber === confirmationNumber) || null;
}

export function getAllAccessCodes(organizationSlug: string): AccessCode[] {
  if (typeof window === 'undefined') {
    return getDefaultAccessCodes().filter(c => c.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  if (!stored) {
    codes = getDefaultAccessCodes();
    localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  } else {
    try {
      codes = JSON.parse(stored);
    } catch {
      codes = getDefaultAccessCodes();
    }
  }

  return codes.filter(c => c.organizationSlug === organizationSlug);
}

export function generateAccessCode(
  bookingId: string,
  confirmationNumber: string,
  organizationSlug: string,
  validFrom: string,
  validUntil: string
): AccessCode {
  const settings = getAccessCodeSettings(organizationSlug);
  if (!settings) {
    throw new Error('Access code settings not found');
  }

  // Generate unique code
  const code = generateCode(settings.codeFormat, settings.codeLength, settings.customPattern);

  // Adjust validity times based on settings
  const adjustedFrom = new Date(validFrom);
  adjustedFrom.setHours(adjustedFrom.getHours() + settings.validityStartOffset);

  const adjustedUntil = new Date(validUntil);
  adjustedUntil.setHours(adjustedUntil.getHours() + settings.validityEndOffset);

  // Determine initial status
  const now = new Date();
  let status: AccessCodeStatus = 'pending';
  if (now >= adjustedFrom && now <= adjustedUntil) {
    status = 'active';
  } else if (now > adjustedUntil) {
    status = 'expired';
  }

  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  try {
    codes = stored ? JSON.parse(stored) : getDefaultAccessCodes();
  } catch {
    codes = getDefaultAccessCodes();
  }

  const newCode: AccessCode = {
    id: `access-${Date.now()}`,
    bookingId,
    confirmationNumber,
    organizationSlug,
    code,
    status,
    validFrom: adjustedFrom.toISOString(),
    validUntil: adjustedUntil.toISOString(),
    usageCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Replace existing code for this booking if any
  const existingIndex = codes.findIndex(c => c.confirmationNumber === confirmationNumber);
  if (existingIndex >= 0) {
    codes[existingIndex] = newCode;
  } else {
    codes.push(newCode);
  }

  localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  return newCode;
}

export function regenerateAccessCode(confirmationNumber: string): AccessCode {
  const existingCode = getAccessCode(confirmationNumber);
  if (!existingCode) {
    throw new Error('No existing access code found for this booking');
  }

  const settings = getAccessCodeSettings(existingCode.organizationSlug);
  if (!settings?.regenerationAllowed) {
    throw new Error('Code regeneration is not allowed');
  }

  // Generate new code but keep the same validity period
  const newCodeValue = generateCode(settings.codeFormat, settings.codeLength, settings.customPattern);

  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  try {
    codes = stored ? JSON.parse(stored) : getDefaultAccessCodes();
  } catch {
    codes = getDefaultAccessCodes();
  }

  const index = codes.findIndex(c => c.confirmationNumber === confirmationNumber);
  if (index >= 0) {
    const existing = codes[index];
    if (existing) {
      codes[index] = {
        ...existing,
        code: newCodeValue,
        usageCount: 0,
        lastUsedAt: undefined,
        updatedAt: new Date().toISOString(),
      };
    }
  }

  localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  return codes.find(c => c.confirmationNumber === confirmationNumber)!;
}

export function revokeAccessCode(confirmationNumber: string, reason?: string): AccessCode {
  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  try {
    codes = stored ? JSON.parse(stored) : getDefaultAccessCodes();
  } catch {
    codes = getDefaultAccessCodes();
  }

  const index = codes.findIndex(c => c.confirmationNumber === confirmationNumber);
  if (index < 0) {
    throw new Error('Access code not found');
  }

  const existing = codes[index];
  if (existing) {
    codes[index] = {
      ...existing,
      status: 'revoked',
      deactivatedAt: new Date().toISOString(),
      notes: reason || existing.notes,
      updatedAt: new Date().toISOString(),
    };
  }

  localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  return codes[index]!;
}

export function activateAccessCode(confirmationNumber: string): AccessCode {
  const stored = localStorage.getItem(ACCESS_CODES_KEY);
  let codes: AccessCode[];

  try {
    codes = stored ? JSON.parse(stored) : getDefaultAccessCodes();
  } catch {
    codes = getDefaultAccessCodes();
  }

  const index = codes.findIndex(c => c.confirmationNumber === confirmationNumber);
  if (index < 0) {
    throw new Error('Access code not found');
  }

  const existing = codes[index];
  if (existing) {
    codes[index] = {
      ...existing,
      status: 'active',
      activatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
  return codes[index]!;
}

// ============================================
// USAGE LOG MANAGEMENT
// ============================================

export function getUsageLog(organizationSlug: string): AccessCodeUsageLog[] {
  if (typeof window === 'undefined') {
    return getDefaultUsageLogs().filter(l => l.organizationSlug === organizationSlug);
  }

  const stored = localStorage.getItem(ACCESS_CODE_USAGE_KEY);
  let logs: AccessCodeUsageLog[];

  if (!stored) {
    logs = getDefaultUsageLogs();
    localStorage.setItem(ACCESS_CODE_USAGE_KEY, JSON.stringify(logs));
  } else {
    try {
      logs = JSON.parse(stored);
    } catch {
      logs = getDefaultUsageLogs();
    }
  }

  return logs.filter(l => l.organizationSlug === organizationSlug);
}

export function getCodeUsageLog(confirmationNumber: string): AccessCodeUsageLog[] {
  if (typeof window === 'undefined') {
    return getDefaultUsageLogs().filter(l => l.confirmationNumber === confirmationNumber);
  }

  const stored = localStorage.getItem(ACCESS_CODE_USAGE_KEY);
  let logs: AccessCodeUsageLog[];

  if (!stored) {
    logs = getDefaultUsageLogs();
    localStorage.setItem(ACCESS_CODE_USAGE_KEY, JSON.stringify(logs));
  } else {
    try {
      logs = JSON.parse(stored);
    } catch {
      logs = getDefaultUsageLogs();
    }
  }

  return logs.filter(l => l.confirmationNumber === confirmationNumber);
}

export function logCodeUsage(
  accessCodeId: string,
  code: string,
  confirmationNumber: string,
  organizationSlug: string,
  gateId?: string,
  gateName?: string,
  success: boolean = true,
  failureReason?: string
): AccessCodeUsageLog {
  const stored = localStorage.getItem(ACCESS_CODE_USAGE_KEY);
  let logs: AccessCodeUsageLog[];

  try {
    logs = stored ? JSON.parse(stored) : getDefaultUsageLogs();
  } catch {
    logs = getDefaultUsageLogs();
  }

  const newLog: AccessCodeUsageLog = {
    id: `usage-${Date.now()}`,
    accessCodeId,
    code,
    confirmationNumber,
    organizationSlug,
    usedAt: new Date().toISOString(),
    gateId,
    gateName,
    success,
    failureReason,
  };

  logs.push(newLog);
  localStorage.setItem(ACCESS_CODE_USAGE_KEY, JSON.stringify(logs));

  // Update usage count on the access code
  if (success) {
    const codesStored = localStorage.getItem(ACCESS_CODES_KEY);
    let codes: AccessCode[];

    try {
      codes = codesStored ? JSON.parse(codesStored) : getDefaultAccessCodes();
    } catch {
      codes = getDefaultAccessCodes();
    }

    const codeIndex = codes.findIndex(c => c.id === accessCodeId);
    if (codeIndex >= 0) {
      const existing = codes[codeIndex];
      if (existing) {
        codes[codeIndex] = {
          ...existing,
          usageCount: existing.usageCount + 1,
          lastUsedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }
      localStorage.setItem(ACCESS_CODES_KEY, JSON.stringify(codes));
    }
  }

  return newLog;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getAccessCodeStatus(code: AccessCode): AccessCodeStatus {
  if (code.status === 'revoked') return 'revoked';

  const now = new Date();
  const validFrom = new Date(code.validFrom);
  const validUntil = new Date(code.validUntil);

  if (now < validFrom) return 'pending';
  if (now > validUntil) return 'expired';
  return 'active';
}

export function getStatusColor(status: AccessCodeStatus): string {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-amber-100 text-amber-800';
    case 'expired':
      return 'bg-gray-100 text-gray-800';
    case 'revoked':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function formatCodeForDisplay(code: string): string {
  // Format code for better readability (e.g., "582741" -> "582-741")
  if (code.length === 6) {
    return `${code.slice(0, 3)}-${code.slice(3)}`;
  }
  if (code.length === 4) {
    return code;
  }
  return code;
}

export function getAccessCodeStats(organizationSlug: string): {
  totalCodes: number;
  activeCodes: number;
  pendingCodes: number;
  expiredCodes: number;
  revokedCodes: number;
  totalUsageToday: number;
} {
  const codes = getAllAccessCodes(organizationSlug);
  const logs = getUsageLog(organizationSlug);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const usageToday = logs.filter(l => {
    const usedDate = new Date(l.usedAt);
    return usedDate >= today;
  }).length;

  const stats = {
    totalCodes: codes.length,
    activeCodes: 0,
    pendingCodes: 0,
    expiredCodes: 0,
    revokedCodes: 0,
    totalUsageToday: usageToday,
  };

  codes.forEach(code => {
    const status = getAccessCodeStatus(code);
    switch (status) {
      case 'active':
        stats.activeCodes++;
        break;
      case 'pending':
        stats.pendingCodes++;
        break;
      case 'expired':
        stats.expiredCodes++;
        break;
      case 'revoked':
        stats.revokedCodes++;
        break;
    }
  });

  return stats;
}

// Validate an access code attempt
export function validateAccessAttempt(
  code: string,
  organizationSlug: string,
  _gateId?: string // Prefixed with underscore to indicate intentionally unused
): { valid: boolean; accessCode?: AccessCode; reason?: string } {
  const codes = getAllAccessCodes(organizationSlug);
  const accessCode = codes.find(c => c.code === code);

  if (!accessCode) {
    return { valid: false, reason: 'Invalid code' };
  }

  const status = getAccessCodeStatus(accessCode);

  if (status === 'revoked') {
    return { valid: false, accessCode, reason: 'Code has been revoked' };
  }

  if (status === 'expired') {
    return { valid: false, accessCode, reason: 'Code has expired' };
  }

  if (status === 'pending') {
    return { valid: false, accessCode, reason: 'Code not yet active' };
  }

  // Check max usage per day
  const settings = getAccessCodeSettings(organizationSlug);
  if (settings?.maxUsagePerDay) {
    const usageLogs = getCodeUsageLog(accessCode.confirmationNumber);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const usageToday = usageLogs.filter(l => {
      const usedDate = new Date(l.usedAt);
      return usedDate >= today && l.success;
    }).length;

    if (usageToday >= settings.maxUsagePerDay) {
      return { valid: false, accessCode, reason: 'Daily usage limit exceeded' };
    }
  }

  return { valid: true, accessCode };
}
