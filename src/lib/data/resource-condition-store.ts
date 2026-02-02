'use client';

// Resource Condition Tracking Store
// Manages condition issues, maintenance status, and resolution history

export type ConditionSeverity = 'minor' | 'major' | 'critical';
export type ConditionStatus = 'open' | 'in_progress' | 'resolved' | 'deferred';
export type IssueCategory = 'plumbing' | 'electrical' | 'structural' | 'hvac' | 'appliance' | 'pest' | 'cleanliness' | 'safety' | 'cosmetic' | 'other';

export interface ConditionIssue {
  id: string;
  organizationSlug: string;
  resourceId: string;
  resourceName: string;
  resourceType: string;
  category: IssueCategory;
  severity: ConditionSeverity;
  title: string;
  description: string;
  photoUrls: string[];
  reportedBy: string;
  reportedAt: string;
  status: ConditionStatus;
  blocksBookings: boolean;
  assignedTo?: string;
  assignedAt?: string;
  estimatedCost?: number;
  actualCost?: number;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  resolutionPhotoUrls?: string[];
  deferredReason?: string;
  deferredUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceConditionSettings {
  organizationSlug: string;
  autoblockOnCritical: boolean;
  autoblockOnMajor: boolean;
  notifyMaintenanceOnNew: boolean;
  notifyManagerOnCritical: boolean;
  defaultAssignee?: string;
  categories: IssueCategory[];
}

const CONDITION_ISSUES_KEY = 'oms_condition_issues';
const CONDITION_SETTINGS_KEY = 'oms_condition_settings';

// Default settings
const defaultSettings: ResourceConditionSettings = {
  organizationSlug: 'demo-campground',
  autoblockOnCritical: true,
  autoblockOnMajor: false,
  notifyMaintenanceOnNew: true,
  notifyManagerOnCritical: true,
  categories: ['plumbing', 'electrical', 'structural', 'hvac', 'appliance', 'pest', 'cleanliness', 'safety', 'cosmetic', 'other'],
};

// Default sample issues
const defaultIssues: ConditionIssue[] = [
  {
    id: 'cond-001',
    organizationSlug: 'demo-campground',
    resourceId: 'rv-001',
    resourceName: 'RV Site #1',
    resourceType: 'RV Site',
    category: 'electrical',
    severity: 'critical',
    title: 'Power pedestal not working',
    description: 'The 50 amp outlet on the power pedestal is not providing power. Tested with multimeter showing no voltage.',
    photoUrls: [],
    reportedBy: 'John Smith (Maintenance)',
    reportedAt: '2025-01-02T10:00:00Z',
    status: 'in_progress',
    blocksBookings: true,
    assignedTo: 'Mike Wilson',
    assignedAt: '2025-01-02T10:30:00Z',
    estimatedCost: 250,
    createdAt: '2025-01-02T10:00:00Z',
    updatedAt: '2025-01-02T10:30:00Z',
  },
  {
    id: 'cond-002',
    organizationSlug: 'demo-campground',
    resourceId: 'cabin-a',
    resourceName: 'Cabin A',
    resourceType: 'Cabin',
    category: 'plumbing',
    severity: 'major',
    title: 'Bathroom faucet leaking',
    description: 'Master bathroom sink faucet has steady drip. Washer likely needs replacement.',
    photoUrls: [],
    reportedBy: 'Sarah Johnson (Housekeeping)',
    reportedAt: '2025-01-01T14:00:00Z',
    status: 'open',
    blocksBookings: false,
    estimatedCost: 75,
    createdAt: '2025-01-01T14:00:00Z',
    updatedAt: '2025-01-01T14:00:00Z',
  },
  {
    id: 'cond-003',
    organizationSlug: 'demo-campground',
    resourceId: 'cabin-b',
    resourceName: 'Cabin B',
    resourceType: 'Cabin',
    category: 'hvac',
    severity: 'minor',
    title: 'AC filter needs replacement',
    description: 'Filter is dirty and due for scheduled replacement. Unit still working fine.',
    photoUrls: [],
    reportedBy: 'Scheduled Maintenance Check',
    reportedAt: '2024-12-28T09:00:00Z',
    status: 'resolved',
    blocksBookings: false,
    assignedTo: 'Tom Brown',
    assignedAt: '2024-12-28T10:00:00Z',
    actualCost: 25,
    resolvedBy: 'Tom Brown',
    resolvedAt: '2024-12-28T11:30:00Z',
    resolutionNotes: 'Replaced filter with MERV-11 filter. AC functioning normally.',
    resolutionPhotoUrls: [],
    createdAt: '2024-12-28T09:00:00Z',
    updatedAt: '2024-12-28T11:30:00Z',
  },
  {
    id: 'cond-004',
    organizationSlug: 'demo-campground',
    resourceId: 'tent-02',
    resourceName: 'Tent Site #2',
    resourceType: 'Tent Site',
    category: 'safety',
    severity: 'major',
    title: 'Fire pit cracked',
    description: 'Metal fire ring has large crack on one side. Needs replacement before use.',
    photoUrls: [],
    reportedBy: 'Guest Report',
    reportedAt: '2025-01-02T16:00:00Z',
    status: 'open',
    blocksBookings: false,
    createdAt: '2025-01-02T16:00:00Z',
    updatedAt: '2025-01-02T16:00:00Z',
  },
  {
    id: 'cond-005',
    organizationSlug: 'demo-campground',
    resourceId: 'rv-003',
    resourceName: 'RV Site #3',
    resourceType: 'RV Site',
    category: 'plumbing',
    severity: 'critical',
    title: 'Water hookup broken',
    description: 'Main water spigot is broken and actively leaking. Water shut off to site.',
    photoUrls: [],
    reportedBy: 'Emergency Call',
    reportedAt: '2025-01-03T08:00:00Z',
    status: 'open',
    blocksBookings: true,
    estimatedCost: 150,
    createdAt: '2025-01-03T08:00:00Z',
    updatedAt: '2025-01-03T08:00:00Z',
  },
  {
    id: 'cond-006',
    organizationSlug: 'demo-campground',
    resourceId: 'cabin-a',
    resourceName: 'Cabin A',
    resourceType: 'Cabin',
    category: 'cosmetic',
    severity: 'minor',
    title: 'Paint chipping on porch railing',
    description: 'Minor paint wear on front porch railing. Cosmetic issue only.',
    photoUrls: [],
    reportedBy: 'Inspection',
    reportedAt: '2024-12-20T10:00:00Z',
    status: 'deferred',
    blocksBookings: false,
    deferredReason: 'Scheduled for spring painting project',
    deferredUntil: '2025-04-01',
    createdAt: '2024-12-20T10:00:00Z',
    updatedAt: '2024-12-22T14:00:00Z',
  },
];

// Get settings
export function getConditionSettings(organizationSlug: string = 'demo-campground'): ResourceConditionSettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(CONDITION_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(CONDITION_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  const settings = JSON.parse(stored);
  if (settings.organizationSlug !== organizationSlug) {
    return { ...defaultSettings, organizationSlug };
  }
  return settings;
}

// Save settings
export function saveConditionSettings(settings: ResourceConditionSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CONDITION_SETTINGS_KEY, JSON.stringify(settings));
}

// Get all issues
export function getConditionIssues(organizationSlug: string = 'demo-campground'): ConditionIssue[] {
  if (typeof window === 'undefined') return defaultIssues;

  const stored = localStorage.getItem(CONDITION_ISSUES_KEY);
  if (!stored) {
    localStorage.setItem(CONDITION_ISSUES_KEY, JSON.stringify(defaultIssues));
    return defaultIssues.filter(i => i.organizationSlug === organizationSlug);
  }

  const issues: ConditionIssue[] = JSON.parse(stored);
  return issues.filter(i => i.organizationSlug === organizationSlug);
}

// Get issues for a specific resource
export function getResourceConditionIssues(resourceId: string): ConditionIssue[] {
  return getConditionIssues().filter(i => i.resourceId === resourceId);
}

// Get open issues for a resource
export function getOpenIssuesForResource(resourceId: string): ConditionIssue[] {
  return getResourceConditionIssues(resourceId).filter(i => i.status !== 'resolved');
}

// Check if resource has blocking issues
export function hasBlockingIssues(resourceId: string): boolean {
  return getConditionIssues().some(
    i => i.resourceId === resourceId && i.blocksBookings && i.status !== 'resolved'
  );
}

// Save an issue
export function saveConditionIssue(issue: ConditionIssue): ConditionIssue {
  if (typeof window === 'undefined') return issue;

  const issues = getConditionIssues();
  const existingIndex = issues.findIndex(i => i.id === issue.id);

  if (existingIndex >= 0) {
    issues[existingIndex] = { ...issue, updatedAt: new Date().toISOString() };
  } else {
    issue.id = `cond-${Date.now()}`;
    issue.createdAt = new Date().toISOString();
    issue.updatedAt = new Date().toISOString();

    // Auto-block based on settings
    const settings = getConditionSettings();
    if (issue.severity === 'critical' && settings.autoblockOnCritical) {
      issue.blocksBookings = true;
    } else if (issue.severity === 'major' && settings.autoblockOnMajor) {
      issue.blocksBookings = true;
    }

    issues.push(issue);
  }

  localStorage.setItem(CONDITION_ISSUES_KEY, JSON.stringify(issues));
  return issue;
}

// Delete an issue
export function deleteConditionIssue(issueId: string): void {
  if (typeof window === 'undefined') return;

  const issues = getConditionIssues();
  const filtered = issues.filter(i => i.id !== issueId);
  localStorage.setItem(CONDITION_ISSUES_KEY, JSON.stringify(filtered));
}

// Assign issue to staff
export function assignIssue(issueId: string, assignee: string): ConditionIssue | null {
  const issues = getConditionIssues();
  const issue = issues.find(i => i.id === issueId);

  if (!issue) return null;

  issue.assignedTo = assignee;
  issue.assignedAt = new Date().toISOString();
  if (issue.status === 'open') {
    issue.status = 'in_progress';
  }

  return saveConditionIssue(issue);
}

// Resolve an issue
export function resolveIssue(
  issueId: string,
  resolvedBy: string,
  notes: string,
  actualCost?: number
): ConditionIssue | null {
  const issues = getConditionIssues();
  const issue = issues.find(i => i.id === issueId);

  if (!issue) return null;

  issue.status = 'resolved';
  issue.resolvedBy = resolvedBy;
  issue.resolvedAt = new Date().toISOString();
  issue.resolutionNotes = notes;
  if (actualCost !== undefined) {
    issue.actualCost = actualCost;
  }
  issue.blocksBookings = false; // Unblock when resolved

  return saveConditionIssue(issue);
}

// Defer an issue
export function deferIssue(issueId: string, reason: string, untilDate?: string): ConditionIssue | null {
  const issues = getConditionIssues();
  const issue = issues.find(i => i.id === issueId);

  if (!issue) return null;

  issue.status = 'deferred';
  issue.deferredReason = reason;
  if (untilDate) {
    issue.deferredUntil = untilDate;
  }

  return saveConditionIssue(issue);
}

// Get condition statistics
export function getConditionStats(): {
  totalIssues: number;
  openIssues: number;
  inProgress: number;
  resolved: number;
  deferred: number;
  critical: number;
  major: number;
  minor: number;
  blockedResources: number;
  byCategory: { category: IssueCategory; count: number }[];
  byResource: { resource: string; count: number }[];
  avgResolutionTime: number; // days
  totalEstimatedCost: number;
  totalActualCost: number;
} {
  const issues = getConditionIssues();
  const resolvedIssues = issues.filter(i => i.status === 'resolved' && i.resolvedAt && i.reportedAt);

  // Calculate average resolution time
  let totalResolutionDays = 0;
  resolvedIssues.forEach(issue => {
    const reported = new Date(issue.reportedAt).getTime();
    const resolved = new Date(issue.resolvedAt!).getTime();
    totalResolutionDays += (resolved - reported) / (1000 * 60 * 60 * 24);
  });

  const categoryMap = new Map<IssueCategory, number>();
  const resourceMap = new Map<string, number>();
  const blockedResources = new Set<string>();

  issues.forEach(i => {
    categoryMap.set(i.category, (categoryMap.get(i.category) || 0) + 1);
    if (i.status !== 'resolved') {
      resourceMap.set(i.resourceName, (resourceMap.get(i.resourceName) || 0) + 1);
    }
    if (i.blocksBookings && i.status !== 'resolved') {
      blockedResources.add(i.resourceId);
    }
  });

  const byCategory = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  const byResource = Array.from(resourceMap.entries())
    .map(([resource, count]) => ({ resource, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalIssues: issues.length,
    openIssues: issues.filter(i => i.status === 'open').length,
    inProgress: issues.filter(i => i.status === 'in_progress').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
    deferred: issues.filter(i => i.status === 'deferred').length,
    critical: issues.filter(i => i.severity === 'critical' && i.status !== 'resolved').length,
    major: issues.filter(i => i.severity === 'major' && i.status !== 'resolved').length,
    minor: issues.filter(i => i.severity === 'minor' && i.status !== 'resolved').length,
    blockedResources: blockedResources.size,
    byCategory,
    byResource,
    avgResolutionTime: resolvedIssues.length > 0
      ? totalResolutionDays / resolvedIssues.length
      : 0,
    totalEstimatedCost: issues
      .filter(i => i.status !== 'resolved')
      .reduce((sum, i) => sum + (i.estimatedCost || 0), 0),
    totalActualCost: issues
      .filter(i => i.status === 'resolved')
      .reduce((sum, i) => sum + (i.actualCost || 0), 0),
  };
}

// Get condition history for a resource
export function getResourceConditionHistory(resourceId: string): ConditionIssue[] {
  return getConditionIssues()
    .filter(i => i.resourceId === resourceId)
    .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
}

// Get category label
export function getCategoryLabel(category: IssueCategory): string {
  const labels: Record<IssueCategory, string> = {
    plumbing: 'Plumbing',
    electrical: 'Electrical',
    structural: 'Structural',
    hvac: 'HVAC',
    appliance: 'Appliance',
    pest: 'Pest Control',
    cleanliness: 'Cleanliness',
    safety: 'Safety',
    cosmetic: 'Cosmetic',
    other: 'Other',
  };
  return labels[category];
}
