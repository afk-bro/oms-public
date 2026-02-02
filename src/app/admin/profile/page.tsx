'use client';

import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Building2,
  Shield,
  Key,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Lock,
  Save,
  Smartphone,
  QrCode,
  Copy,
  CheckCircle2,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';

interface DemoUser {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId: string;
  organizationName: string;
  phone?: string;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  backupCodes?: string[];
}

// Generate a random base32 secret for TOTP
function generateTOTPSecret(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  for (let i = 0; i < 32; i++) {
    secret += chars[Math.floor(Math.random() * chars.length)];
  }
  return secret;
}

// Generate backup codes
function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 8; i++) {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase() + '-' +
                 Math.random().toString(36).substring(2, 6).toUpperCase();
    codes.push(code);
  }
  return codes;
}

// Validate TOTP code (demo mode - accepts any 6-digit code)
function validateTOTPCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

function calculatePasswordStrength(password: string): PasswordStrength {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const score = Object.values(requirements).filter(Boolean).length;

  let label = 'Very Weak';
  let color = 'bg-red-500';

  if (score === 5) {
    label = 'Strong';
    color = 'bg-green-500';
  } else if (score >= 4) {
    label = 'Good';
    color = 'bg-blue-500';
  } else if (score >= 3) {
    label = 'Fair';
    color = 'bg-yellow-500';
  } else if (score >= 2) {
    label = 'Weak';
    color = 'bg-orange-500';
  }

  return { score, label, color, requirements };
}

export default function ProfilePage() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Profile form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength | null>(null);

  // 2FA state
  const [show2FASetupModal, setShow2FASetupModal] = useState(false);
  const [show2FADisableModal, setShow2FADisableModal] = useState(false);
  const [showBackupCodesModal, setShowBackupCodesModal] = useState(false);
  const [twoFactorStep, setTwoFactorStep] = useState<'qr' | 'verify' | 'backup'>('qr');
  const [tempSecret, setTempSecret] = useState('');
  const [tempBackupCodes, setTempBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState('');
  const [twoFactorSaving, setTwoFactorSaving] = useState(false);
  const [copiedBackupCodes, setCopiedBackupCodes] = useState(false);
  const [disableCode, setDisableCode] = useState('');

  useEffect(() => {
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        setUser(session);
        setFormData({
          name: session.name || '',
          email: session.email || '',
          phone: session.phone || '',
        });
      } catch {
        // Invalid session
      }
    }
  }, []);

  // Update password strength when new password changes
  useEffect(() => {
    if (passwordForm.newPassword) {
      setPasswordStrength(calculatePasswordStrength(passwordForm.newPassword));
    } else {
      setPasswordStrength(null);
    }
  }, [passwordForm.newPassword]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setErrorMessage('');

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update session in localStorage
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        const updatedSession = {
          ...session,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        };
        localStorage.setItem('oms-demo-session', JSON.stringify(updatedSession));
        setUser(updatedSession);
        setSuccessMessage('Profile updated successfully!');
        setIsEditing(false);

        // Clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch {
        setErrorMessage('Failed to update profile');
      }
    }

    setProfileSaving(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    // Validation
    if (!passwordForm.currentPassword) {
      setPasswordError('Current password is required');
      return;
    }

    if (!passwordForm.newPassword) {
      setPasswordError('New password is required');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordStrength && passwordStrength.score < 3) {
      setPasswordError('Please choose a stronger password');
      return;
    }

    setPasswordSaving(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // In demo mode, we just accept any current password
    // In production, this would validate against the actual password

    setPasswordSaving(false);
    setShowPasswordModal(false);
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setSuccessMessage('Password changed successfully! Use your new password next time you log in.');

    // Clear success message after 5 seconds
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'admin':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // 2FA Functions
  const startTwoFactorSetup = () => {
    const secret = generateTOTPSecret();
    const codes = generateBackupCodes();
    setTempSecret(secret);
    setTempBackupCodes(codes);
    setTwoFactorStep('qr');
    setVerificationCode('');
    setTwoFactorError('');
    setShow2FASetupModal(true);
  };

  const handleVerifyTwoFactor = async () => {
    if (!validateTOTPCode(verificationCode)) {
      setTwoFactorError('Please enter a valid 6-digit code');
      return;
    }

    setTwoFactorSaving(true);

    // Simulate verification
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In demo mode, accept any valid 6-digit code
    // Move to backup codes step
    setTwoFactorStep('backup');
    setTwoFactorSaving(false);
  };

  const handleCompleteTwoFactorSetup = async () => {
    setTwoFactorSaving(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    // Update user in localStorage
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        const updatedSession = {
          ...session,
          twoFactorEnabled: true,
          twoFactorSecret: tempSecret,
          backupCodes: tempBackupCodes,
        };
        localStorage.setItem('oms-demo-session', JSON.stringify(updatedSession));
        setUser(updatedSession);
      } catch {
        // Handle error
      }
    }

    setTwoFactorSaving(false);
    setShow2FASetupModal(false);
    setSuccessMessage('Two-factor authentication has been enabled successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const handleDisableTwoFactor = async () => {
    if (!validateTOTPCode(disableCode)) {
      setTwoFactorError('Please enter a valid 6-digit code');
      return;
    }

    setTwoFactorSaving(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update user in localStorage
    const sessionStr = localStorage.getItem('oms-demo-session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        const updatedSession = {
          ...session,
          twoFactorEnabled: false,
          twoFactorSecret: undefined,
          backupCodes: undefined,
        };
        localStorage.setItem('oms-demo-session', JSON.stringify(updatedSession));
        setUser(updatedSession);
      } catch {
        // Handle error
      }
    }

    setTwoFactorSaving(false);
    setShow2FADisableModal(false);
    setDisableCode('');
    setTwoFactorError('');
    setSuccessMessage('Two-factor authentication has been disabled.');
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const copyBackupCodes = () => {
    const codesText = tempBackupCodes.join('\n');
    navigator.clipboard.writeText(codesText);
    setCopiedBackupCodes(true);
    setTimeout(() => setCopiedBackupCodes(false), 2000);
  };

  const viewExistingBackupCodes = () => {
    if (user?.backupCodes) {
      setTempBackupCodes(user.backupCodes);
      setShowBackupCodesModal(true);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-[#06251c] dark:border-gray-600 dark:border-t-[#c8a75a]"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage your account information and security settings
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-lg bg-green-50 p-4 text-green-700 dark:bg-green-900/30 dark:text-green-300">
          <Check className="h-5 w-5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-lg bg-red-50 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="h-5 w-5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {/* Profile Header */}
        <div className="border-b border-gray-200 p-6 dark:border-gray-700">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#06251c] text-2xl font-bold text-white dark:bg-[#c8a75a] dark:text-[#06251c]">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{user.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getRoleBadgeColor(user.role)}`}>
                  <Shield className="h-3 w-3" />
                  {user.role}
                </span>
              </div>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleProfileSubmit} className="p-6">
          <div className="space-y-6">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm transition-colors ${
                    isEditing
                      ? 'border-gray-300 bg-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]'
                      : 'border-transparent bg-gray-50 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300'
                  }`}
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!isEditing}
                  className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm transition-colors ${
                    isEditing
                      ? 'border-gray-300 bg-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]'
                      : 'border-transparent bg-gray-50 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300'
                  }`}
                />
              </div>
            </div>

            {/* Phone Field */}
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!isEditing}
                  placeholder={isEditing ? 'Enter phone number' : 'Not set'}
                  className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm transition-colors ${
                    isEditing
                      ? 'border-gray-300 bg-white focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]'
                      : 'border-transparent bg-gray-50 text-gray-700 dark:bg-gray-700/50 dark:text-gray-300'
                  }`}
                />
              </div>
            </div>

            {/* Organization (Read-only) */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Organization
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={user.organizationName}
                  disabled
                  className="w-full rounded-lg border border-transparent bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-700 dark:bg-gray-700/50 dark:text-gray-300"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Contact your administrator to change organization
              </p>
            </div>
          </div>

          {/* Form Actions */}
          {isEditing && (
            <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={profileSaving}
                className="flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
              >
                {profileSaving ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Security Section */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-200 p-6 dark:border-gray-700">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <Lock className="h-5 w-5" />
            Security
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your password and security preferences
          </p>
        </div>

        <div className="space-y-4 p-6">
          {/* Password Section */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                <Key className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Password</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Last changed: Never
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Change Password
            </button>
          </div>

          {/* Two-Factor Authentication Section */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                user.twoFactorEnabled
                  ? 'bg-green-100 dark:bg-green-900/30'
                  : 'bg-gray-100 dark:bg-gray-700'
              }`}>
                {user.twoFactorEnabled ? (
                  <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
                ) : (
                  <Smartphone className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</p>
                  {user.twoFactorEnabled && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Enabled
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {user.twoFactorEnabled
                    ? 'Your account is protected with an authenticator app'
                    : 'Add an extra layer of security to your account'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user.twoFactorEnabled && (
                <button
                  onClick={viewExistingBackupCodes}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  View Backup Codes
                </button>
              )}
              <button
                onClick={() => {
                  if (user.twoFactorEnabled) {
                    setShow2FADisableModal(true);
                    setDisableCode('');
                    setTwoFactorError('');
                  } else {
                    startTwoFactorSetup();
                  }
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  user.twoFactorEnabled
                    ? 'border border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20'
                    : 'bg-[#06251c] text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]'
                }`}
              >
                {user.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Change Password</h3>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordError('');
                  setPasswordForm({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                  });
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {passwordError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {/* Current Password */}
              <div>
                <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    id="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  New Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    id="newPassword"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {passwordStrength && (
                  <div className="mt-2">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-gray-500 dark:text-gray-400">Password strength:</span>
                      <span className={`font-medium ${
                        passwordStrength.label === 'Strong' ? 'text-green-600 dark:text-green-400' :
                        passwordStrength.label === 'Good' ? 'text-blue-600 dark:text-blue-400' :
                        passwordStrength.label === 'Fair' ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-red-600 dark:text-red-400'
                      }`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={`h-full transition-all ${passwordStrength.color}`}
                        style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                      />
                    </div>
                    <ul className="mt-2 grid grid-cols-2 gap-1 text-xs">
                      <li className={`flex items-center gap-1 ${passwordStrength.requirements.minLength ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                        {passwordStrength.requirements.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        8+ characters
                      </li>
                      <li className={`flex items-center gap-1 ${passwordStrength.requirements.hasUppercase ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                        {passwordStrength.requirements.hasUppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Uppercase
                      </li>
                      <li className={`flex items-center gap-1 ${passwordStrength.requirements.hasLowercase ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                        {passwordStrength.requirements.hasLowercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Lowercase
                      </li>
                      <li className={`flex items-center gap-1 ${passwordStrength.requirements.hasNumber ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                        {passwordStrength.requirements.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Number
                      </li>
                      <li className={`flex items-center gap-1 ${passwordStrength.requirements.hasSpecial ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                        {passwordStrength.requirements.hasSpecial ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        Special char
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    placeholder="Confirm new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                  <p className="mt-1 text-xs text-red-500">Passwords do not match</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordError('');
                    setPasswordForm({
                      currentPassword: '',
                      newPassword: '',
                      confirmPassword: '',
                    });
                  }}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
                >
                  {passwordSaving ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                      Changing...
                    </>
                  ) : (
                    'Change Password'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2FA Setup Modal */}
      {show2FASetupModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {twoFactorStep === 'qr' && 'Set Up Two-Factor Authentication'}
                {twoFactorStep === 'verify' && 'Verify Your Authenticator App'}
                {twoFactorStep === 'backup' && 'Save Your Backup Codes'}
              </h3>
              <button
                onClick={() => {
                  setShow2FASetupModal(false);
                  setTwoFactorStep('qr');
                  setVerificationCode('');
                  setTwoFactorError('');
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {twoFactorError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {twoFactorError}
              </div>
            )}

            {/* Step 1: QR Code */}
            {twoFactorStep === 'qr' && (
              <div className="space-y-6">
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                  <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
                    Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                  </p>
                  {/* QR Code Placeholder - In production, use a QR library */}
                  <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800">
                    <div className="text-center">
                      <QrCode className="mx-auto h-24 w-24 text-gray-400" />
                      <p className="mt-2 text-xs text-gray-500">QR Code</p>
                      <p className="text-[10px] text-gray-400">Scan with app</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Or enter this code manually:
                  </p>
                  <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-3 font-mono text-sm dark:bg-gray-700">
                    <span className="flex-1 break-all text-gray-900 dark:text-white">
                      {tempSecret.match(/.{1,4}/g)?.join(' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(tempSecret);
                      }}
                      className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-600 dark:hover:text-gray-300"
                      title="Copy secret"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShow2FASetupModal(false)}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setTwoFactorStep('verify')}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Verify Code */}
            {twoFactorStep === 'verify' && (
              <div className="space-y-6">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Enter the 6-digit verification code from your authenticator app to confirm setup.
                </p>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setVerificationCode(value);
                    }}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-center font-mono text-2xl tracking-widest focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFactorStep('qr');
                      setVerificationCode('');
                      setTwoFactorError('');
                    }}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyTwoFactor}
                    disabled={twoFactorSaving || verificationCode.length !== 6}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
                  >
                    {twoFactorSaving ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                        Verifying...
                      </>
                    ) : (
                      'Verify'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Backup Codes */}
            {twoFactorStep === 'backup' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-300">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                  <span>Authenticator app verified successfully!</span>
                </div>

                <div>
                  <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">
                    Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
                  </p>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-700/50">
                    <div className="grid grid-cols-2 gap-2">
                      {tempBackupCodes.map((code, index) => (
                        <div
                          key={index}
                          className="rounded bg-white px-3 py-2 font-mono text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                          {code}
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={copyBackupCodes}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-white dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                      {copiedBackupCodes ? (
                        <>
                          <Check className="h-4 w-4 text-green-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy All Codes
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Each code can only be used once. Generate new codes after using them all.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCompleteTwoFactorSetup}
                    disabled={twoFactorSaving}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] disabled:opacity-50 dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
                  >
                    {twoFactorSaving ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                        Enabling...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Done - Enable 2FA
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2FA Disable Modal */}
      {show2FADisableModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Disable Two-Factor Authentication
              </h3>
              <button
                onClick={() => {
                  setShow2FADisableModal(false);
                  setDisableCode('');
                  setTwoFactorError('');
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>Disabling 2FA will make your account less secure.</span>
            </div>

            {twoFactorError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {twoFactorError}
              </div>
            )}

            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Enter the 6-digit code from your authenticator app to confirm disabling 2FA.
              </p>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Verification Code
                </label>
                <input
                  type="text"
                  value={disableCode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setDisableCode(value);
                  }}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-center font-mono text-2xl tracking-widest focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-[#c8a75a] dark:focus:ring-[#c8a75a]"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShow2FADisableModal(false);
                    setDisableCode('');
                    setTwoFactorError('');
                  }}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDisableTwoFactor}
                  disabled={twoFactorSaving || disableCode.length !== 6}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {twoFactorSaving ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                      Disabling...
                    </>
                  ) : (
                    <>
                      <ShieldOff className="h-4 w-4" />
                      Disable 2FA
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Backup Codes Modal */}
      {showBackupCodesModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Your Backup Codes
              </h3>
              <button
                onClick={() => setShowBackupCodesModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Use these codes if you lose access to your authenticator app.
              </p>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-700/50">
                <div className="grid grid-cols-2 gap-2">
                  {tempBackupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="rounded bg-white px-3 py-2 font-mono text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    >
                      {code}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={copyBackupCodes}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-white dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  {copiedBackupCodes ? (
                    <>
                      <Check className="h-4 w-4 text-green-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy All Codes
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowBackupCodesModal(false)}
                className="w-full rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-[#06251c] dark:hover:bg-[#d4b86a]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
