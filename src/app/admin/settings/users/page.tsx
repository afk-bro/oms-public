'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  ShieldCheck,
  ShieldAlert,
  MoreVertical,
  Trash2,
  Send,
  X,
  Clock,
  UserX,
  UserCheck,
  ArrowLeft,
  Crown,
  Copy,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import { useUserRole } from '@/lib/hooks/useUserRole';

// User type definition
interface User {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'inactive' | 'pending';
  invitedAt?: string;
  joinedAt?: string;
  lastActive?: string;
}

// Invitation type definition
interface Invitation {
  id: string;
  email: string;
  role: 'admin' | 'member';
  sentAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired';
}

// Mock users data
const initialUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'owner',
    status: 'active',
    joinedAt: '2024-01-01T00:00:00Z',
    lastActive: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'manager@example.com',
    name: 'John Manager',
    role: 'admin',
    status: 'active',
    joinedAt: '2024-06-15T00:00:00Z',
    lastActive: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '3',
    email: 'staff@example.com',
    name: 'Sarah Staff',
    role: 'member',
    status: 'active',
    joinedAt: '2024-09-01T00:00:00Z',
    lastActive: new Date(Date.now() - 172800000).toISOString(),
  },
];

// Mock pending invitations
const initialInvitations: Invitation[] = [
  {
    id: 'inv-1',
    email: 'newuser@example.com',
    role: 'member',
    sentAt: new Date(Date.now() - 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 6 * 86400000).toISOString(),
    status: 'pending',
  },
];

// Role badge component
function RoleBadge({ role }: { role: User['role'] }) {
  const config = {
    owner: { bg: 'bg-purple-100', text: 'text-purple-700', icon: Crown, label: 'Owner' },
    admin: { bg: 'bg-blue-100', text: 'text-blue-700', icon: ShieldCheck, label: 'Admin' },
    member: { bg: 'bg-gray-100', text: 'text-gray-700', icon: Shield, label: 'Member' },
  };

  const { bg, text, icon: Icon, label } = config[role];

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${bg} ${text}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

// Status badge component
function StatusBadge({ status }: { status: User['status'] }) {
  const config = {
    active: { bg: 'bg-green-100', text: 'text-green-700', label: 'Active' },
    inactive: { bg: 'bg-red-100', text: 'text-red-700', label: 'Inactive' },
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
  };

  const { bg, text, label } = config[status];

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${bg} ${text}`}>
      {label}
    </span>
  );
}

export default function UsersSettingsPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [invitations, setInvitations] = useState<Invitation[]>(initialInvitations);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');
  const [isInviting, setIsInviting] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Get user role for access control
  const { canManageUsers, isLoading: roleLoading, role } = useUserRole();

  // Load users from localStorage on mount
  useEffect(() => {
    const savedUsers = localStorage.getItem('oms-users');
    const savedInvitations = localStorage.getItem('oms-invitations');

    if (savedUsers) {
      try {
        setUsers(JSON.parse(savedUsers));
      } catch (e) {
        console.error('Failed to parse saved users', e);
      }
    }

    if (savedInvitations) {
      try {
        setInvitations(JSON.parse(savedInvitations));
      } catch (e) {
        console.error('Failed to parse saved invitations', e);
      }
    }
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem('oms-users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('oms-invitations', JSON.stringify(invitations));
  }, [invitations]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Handle sending invitation
  const handleSendInvitation = async () => {
    if (!inviteEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    // Check if email is already in use
    if (users.some(u => u.email.toLowerCase() === inviteEmail.toLowerCase())) {
      toast.error('A user with this email already exists');
      return;
    }

    // Check if invitation already exists
    if (invitations.some(i => i.email.toLowerCase() === inviteEmail.toLowerCase() && i.status === 'pending')) {
      toast.error('An invitation has already been sent to this email');
      return;
    }

    setIsInviting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newInvitation: Invitation = {
      id: `inv-${Date.now()}`,
      email: inviteEmail,
      role: inviteRole,
      sentAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      status: 'pending',
    };

    setInvitations([...invitations, newInvitation]);
    setShowInviteModal(false);
    setInviteEmail('');
    setInviteRole('member');
    setIsInviting(false);

    toast.success(`Invitation sent to ${inviteEmail}`, {
      description: 'The user will receive an email with instructions to join.',
    });
  };

  // Handle resend invitation
  const handleResendInvitation = async (invitationId: string) => {
    const invitation = invitations.find(i => i.id === invitationId);
    if (!invitation) return;

    // Update the invitation
    setInvitations(invitations.map(i =>
      i.id === invitationId
        ? { ...i, sentAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() }
        : i
    ));

    toast.success(`Invitation resent to ${invitation.email}`);
  };

  // Handle cancel invitation
  const handleCancelInvitation = (invitationId: string) => {
    setInvitations(invitations.filter(i => i.id !== invitationId));
    toast.success('Invitation cancelled');
  };

  // Handle toggle user status
  const handleToggleUserStatus = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user || user.role === 'owner') return;

    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    setUsers(users.map(u =>
      u.id === userId ? { ...u, status: newStatus } : u
    ));

    setShowDeactivateConfirm(null);
    toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
  };

  // Handle change user role
  const handleChangeRole = (userId: string, newRole: 'admin' | 'member') => {
    const user = users.find(u => u.id === userId);
    if (!user || user.role === 'owner') return;

    setUsers(users.map(u =>
      u.id === userId ? { ...u, role: newRole } : u
    ));

    toast.success(`User role changed to ${newRole}`);
    setActiveDropdown(null);
  };

  // Handle delete user
  const handleDeleteUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user || user.role === 'owner') return;

    setUsers(users.filter(u => u.id !== userId));
    setShowDeleteConfirm(null);
    toast.success('User removed successfully');
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDate(dateString);
  };

  // Copy invitation link
  const handleCopyInviteLink = (email: string) => {
    const inviteLink = `${window.location.origin}/invite?email=${encodeURIComponent(email)}&token=demo-token`;
    navigator.clipboard.writeText(inviteLink);
    toast.success('Invitation link copied to clipboard');
  };

  // Show loading state while checking role
  if (roleLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  // Check access - only owner can manage users
  if (!canManageUsers) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mb-6 text-gray-600">
            You don&apos;t have permission to manage users.
            {role === 'admin' && (
              <span className="block mt-2 text-sm">
                Only organization owners can invite and manage team members.
              </span>
            )}
            {role === 'member' && (
              <span className="block mt-2 text-sm">
                Please contact your organization owner for user management requests.
              </span>
            )}
          </p>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white transition-colors hover:bg-[#0a3d2e]"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Settings
          </Link>
        </div>
      </div>
    );
  }

  const pendingInvitations = invitations.filter(i => i.status === 'pending');

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Team Members</h1>
            <p className="mt-1 text-gray-600">
              Manage your organization&apos;s team members and roles
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-[#0a3d2e]"
        >
          <UserPlus className="h-5 w-5" />
          Invite User
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">
                {users.filter(u => u.status === 'active').length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending Invitations</p>
              <p className="text-2xl font-semibold text-gray-900">
                {pendingInvitations.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <UserX className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Inactive Users</p>
              <p className="text-2xl font-semibold text-gray-900">
                {users.filter(u => u.status === 'inactive').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Invitations */}
      {pendingInvitations.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Pending Invitations</h2>
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 overflow-hidden">
            <div className="divide-y divide-yellow-200">
              {pendingInvitations.map((invitation) => (
                <div key={invitation.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
                      <Mail className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{invitation.email}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <RoleBadge role={invitation.role} />
                        <span>·</span>
                        <span>Sent {formatRelativeTime(invitation.sentAt)}</span>
                        <span>·</span>
                        <span>Expires {formatDate(invitation.expiresAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyInviteLink(invitation.email)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      title="Copy invitation link"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleResendInvitation(invitation.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Resend
                    </button>
                    <button
                      onClick={() => handleCancelInvitation(invitation.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users List */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Team Members</h2>
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
          <div className="divide-y divide-gray-200">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full font-medium text-white ${
                    user.role === 'owner' ? 'bg-purple-600' : user.role === 'admin' ? 'bg-blue-600' : 'bg-gray-600'
                  }`}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <RoleBadge role={user.role} />
                      <StatusBadge status={user.status} />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>{user.email}</span>
                      <span>·</span>
                      <span>Joined {formatDate(user.joinedAt || '')}</span>
                      {user.lastActive && (
                        <>
                          <span>·</span>
                          <span>Active {formatRelativeTime(user.lastActive)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {user.role !== 'owner' && (
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDropdown(activeDropdown === user.id ? null : user.id);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <MoreVertical className="h-5 w-5 text-gray-500" />
                    </button>

                    {activeDropdown === user.id && (
                      <div
                        className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-gray-200 bg-white shadow-lg z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-1">
                          <button
                            onClick={() => handleChangeRole(user.id, user.role === 'admin' ? 'member' : 'admin')}
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Make {user.role === 'admin' ? 'Member' : 'Admin'}
                          </button>
                          <button
                            onClick={() => {
                              setShowDeactivateConfirm(user.id);
                              setActiveDropdown(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            {user.status === 'active' ? (
                              <>
                                <UserX className="h-4 w-4" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-4 w-4" />
                                Activate
                              </>
                            )}
                          </button>
                          <hr className="my-1" />
                          <button
                            onClick={() => {
                              setShowDeleteConfirm(user.id);
                              setActiveDropdown(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove User
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role Descriptions */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="font-medium text-gray-900 mb-3">Role Permissions</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <Crown className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Owner</p>
              <p className="text-sm text-gray-600">Full access including user management, billing, and settings</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Admin</p>
              <p className="text-sm text-gray-600">Manage bookings, resources, reports, and settings</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Shield className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Member</p>
              <p className="text-sm text-gray-600">View calendar and bookings, limited editing access</p>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Invite Team Member</h2>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteEmail('');
                  setInviteRole('member');
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setInviteRole('admin')}
                    className={`flex items-center gap-2 rounded-lg border p-3 transition-colors ${
                      inviteRole === 'admin'
                        ? 'border-[#06251c] bg-[#06251c]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <ShieldCheck className={`h-5 w-5 ${inviteRole === 'admin' ? 'text-[#06251c]' : 'text-gray-400'}`} />
                    <div className="text-left">
                      <p className={`font-medium ${inviteRole === 'admin' ? 'text-[#06251c]' : 'text-gray-900'}`}>Admin</p>
                      <p className="text-xs text-gray-500">Full management</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInviteRole('member')}
                    className={`flex items-center gap-2 rounded-lg border p-3 transition-colors ${
                      inviteRole === 'member'
                        ? 'border-[#06251c] bg-[#06251c]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Shield className={`h-5 w-5 ${inviteRole === 'member' ? 'text-[#06251c]' : 'text-gray-400'}`} />
                    <div className="text-left">
                      <p className={`font-medium ${inviteRole === 'member' ? 'text-[#06251c]' : 'text-gray-900'}`}>Member</p>
                      <p className="text-xs text-gray-500">View only</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteEmail('');
                  setInviteRole('member');
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendInvitation}
                disabled={isInviting || !inviteEmail.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] disabled:opacity-50"
              >
                {isInviting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Invitation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Modal */}
      {showDeactivateConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
                <UserX className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {users.find(u => u.id === showDeactivateConfirm)?.status === 'active' ? 'Deactivate' : 'Activate'} User?
                </h2>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              {users.find(u => u.id === showDeactivateConfirm)?.status === 'active'
                ? 'This user will no longer be able to access the system until reactivated.'
                : 'This user will regain access to the system with their existing role.'}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeactivateConfirm(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleToggleUserStatus(showDeactivateConfirm)}
                className="rounded-lg bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700"
              >
                {users.find(u => u.id === showDeactivateConfirm)?.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Remove User?</h2>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              This will permanently remove this user from your organization. This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteUser(showDeleteConfirm)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Remove User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
