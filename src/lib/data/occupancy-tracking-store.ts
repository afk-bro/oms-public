/**
 * Fire Safety Occupancy Tracking Store
 * Tracks real-time occupancy across property and areas for safety compliance
 */

export interface AreaOccupancyLimit {
  id: string;
  name: string;
  maxCapacity: number;
  currentOccupancy: number;
  type: 'building' | 'amenity' | 'outdoor' | 'common';
  warningThreshold: number; // percentage (e.g., 80)
  enabled: boolean;
}

export interface OccupancySettings {
  totalPropertyLimit: number;
  warningThreshold: number; // percentage
  blockCheckInsAtCapacity: boolean;
  dayVisitorTrackingEnabled: boolean;
  realTimeTrackingEnabled: boolean;
  notifyOnWarning: boolean;
  notifyOnCapacity: boolean;
  areas: AreaOccupancyLimit[];
}

export interface OccupancyLogEntry {
  id: string;
  timestamp: Date;
  area: string; // 'property' for total or area id
  occupancy: number;
  capacity: number;
  percentage: number;
  event: 'check-in' | 'check-out' | 'day-visitor-in' | 'day-visitor-out' | 'manual-adjust' | 'snapshot';
  notes?: string;
}

export interface DayVisitor {
  id: string;
  name: string;
  checkInTime: Date;
  checkOutTime?: Date;
  partySize: number;
  purpose: string;
  hostBookingId?: string;
}

const OCCUPANCY_SETTINGS_KEY = 'oms_occupancy_settings';
const OCCUPANCY_LOG_KEY = 'oms_occupancy_log';
const DAY_VISITORS_KEY = 'oms_day_visitors';

const defaultSettings: OccupancySettings = {
  totalPropertyLimit: 500,
  warningThreshold: 80,
  blockCheckInsAtCapacity: true,
  dayVisitorTrackingEnabled: true,
  realTimeTrackingEnabled: true,
  notifyOnWarning: true,
  notifyOnCapacity: true,
  areas: [
    {
      id: 'pool',
      name: 'Pool Area',
      maxCapacity: 50,
      currentOccupancy: 0,
      type: 'amenity',
      warningThreshold: 80,
      enabled: true,
    },
    {
      id: 'clubhouse',
      name: 'Clubhouse',
      maxCapacity: 100,
      currentOccupancy: 0,
      type: 'building',
      warningThreshold: 80,
      enabled: true,
    },
    {
      id: 'playground',
      name: 'Playground',
      maxCapacity: 30,
      currentOccupancy: 0,
      type: 'outdoor',
      warningThreshold: 80,
      enabled: true,
    },
    {
      id: 'beach',
      name: 'Beach Access',
      maxCapacity: 75,
      currentOccupancy: 0,
      type: 'outdoor',
      warningThreshold: 80,
      enabled: true,
    },
    {
      id: 'store',
      name: 'Camp Store',
      maxCapacity: 25,
      currentOccupancy: 0,
      type: 'building',
      warningThreshold: 80,
      enabled: true,
    },
  ],
};

// Settings Management
export function getOccupancySettings(): OccupancySettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(OCCUPANCY_SETTINGS_KEY);
  if (!stored) return defaultSettings;

  try {
    return JSON.parse(stored);
  } catch {
    return defaultSettings;
  }
}

export function saveOccupancySettings(settings: OccupancySettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(OCCUPANCY_SETTINGS_KEY, JSON.stringify(settings));
}

// Calculate Current Property Occupancy from Active Bookings
export function getCurrentPropertyOccupancy(): {
  guests: number;
  dayVisitors: number;
  total: number;
  capacity: number;
  percentage: number;
  isWarning: boolean;
  isAtCapacity: boolean;
} {
  const settings = getOccupancySettings();

  // Get guest count from active bookings (mock for demo)
  // In real app, this would sum guests from checked-in bookings
  const mockActiveGuests = 127; // Simulated current guests

  // Get day visitors
  const dayVisitors = getActiveDayVisitors();
  const dayVisitorCount = dayVisitors.reduce((sum, v) => sum + v.partySize, 0);

  const total = mockActiveGuests + dayVisitorCount;
  const percentage = Math.round((total / settings.totalPropertyLimit) * 100);

  return {
    guests: mockActiveGuests,
    dayVisitors: dayVisitorCount,
    total,
    capacity: settings.totalPropertyLimit,
    percentage,
    isWarning: percentage >= settings.warningThreshold,
    isAtCapacity: total >= settings.totalPropertyLimit,
  };
}

// Area Occupancy Management
export function getAreaOccupancy(areaId: string): AreaOccupancyLimit | null {
  const settings = getOccupancySettings();
  return settings.areas.find(a => a.id === areaId) || null;
}

export function updateAreaOccupancy(areaId: string, occupancy: number): void {
  const settings = getOccupancySettings();
  const areaIndex = settings.areas.findIndex(a => a.id === areaId);

  if (areaIndex !== -1) {
    const area = settings.areas[areaIndex];
    if (!area) return;
    area.currentOccupancy = occupancy;
    saveOccupancySettings(settings);

    // Log the change
    logOccupancyEvent({
      area: areaId,
      occupancy,
      capacity: area.maxCapacity,
      event: 'manual-adjust',
    });
  }
}

export function addArea(area: Omit<AreaOccupancyLimit, 'id' | 'currentOccupancy'>): AreaOccupancyLimit {
  const settings = getOccupancySettings();
  const newArea: AreaOccupancyLimit = {
    ...area,
    id: `area-${Date.now()}`,
    currentOccupancy: 0,
  };
  settings.areas.push(newArea);
  saveOccupancySettings(settings);
  return newArea;
}

export function removeArea(areaId: string): void {
  const settings = getOccupancySettings();
  settings.areas = settings.areas.filter(a => a.id !== areaId);
  saveOccupancySettings(settings);
}

// Day Visitor Management
export function getDayVisitors(): DayVisitor[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(DAY_VISITORS_KEY);
  if (!stored) return [];

  try {
    const visitors = JSON.parse(stored);
    return visitors.map((v: DayVisitor) => ({
      ...v,
      checkInTime: new Date(v.checkInTime),
      checkOutTime: v.checkOutTime ? new Date(v.checkOutTime) : undefined,
    }));
  } catch {
    return [];
  }
}

export function getActiveDayVisitors(): DayVisitor[] {
  return getDayVisitors().filter(v => !v.checkOutTime);
}

export function checkInDayVisitor(visitor: Omit<DayVisitor, 'id' | 'checkInTime' | 'checkOutTime'>): DayVisitor {
  const visitors = getDayVisitors();
  const newVisitor: DayVisitor = {
    ...visitor,
    id: `visitor-${Date.now()}`,
    checkInTime: new Date(),
  };
  visitors.push(newVisitor);
  localStorage.setItem(DAY_VISITORS_KEY, JSON.stringify(visitors));

  // Log the event
  logOccupancyEvent({
    area: 'property',
    occupancy: getCurrentPropertyOccupancy().total,
    capacity: getOccupancySettings().totalPropertyLimit,
    event: 'day-visitor-in',
    notes: `${visitor.name} (${visitor.partySize} guests)`,
  });

  return newVisitor;
}

export function checkOutDayVisitor(visitorId: string): void {
  const visitors = getDayVisitors();
  const visitorIndex = visitors.findIndex(v => v.id === visitorId);

  if (visitorIndex !== -1) {
    const visitor = visitors[visitorIndex];
    if (!visitor) return;
    visitor.checkOutTime = new Date();
    localStorage.setItem(DAY_VISITORS_KEY, JSON.stringify(visitors));

    // Log the event
    logOccupancyEvent({
      area: 'property',
      occupancy: getCurrentPropertyOccupancy().total,
      capacity: getOccupancySettings().totalPropertyLimit,
      event: 'day-visitor-out',
      notes: `${visitor.name} (${visitor.partySize} guests)`,
    });
  }
}

// Occupancy Log
export function getOccupancyLog(): OccupancyLogEntry[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(OCCUPANCY_LOG_KEY);
  if (!stored) return generateMockLog();

  try {
    const logs = JSON.parse(stored);
    return logs.map((l: OccupancyLogEntry) => ({
      ...l,
      timestamp: new Date(l.timestamp),
    }));
  } catch {
    return generateMockLog();
  }
}

function logOccupancyEvent(entry: Omit<OccupancyLogEntry, 'id' | 'timestamp' | 'percentage'>): void {
  const logs = getOccupancyLog();
  const newEntry: OccupancyLogEntry = {
    ...entry,
    id: `log-${Date.now()}`,
    timestamp: new Date(),
    percentage: Math.round((entry.occupancy / entry.capacity) * 100),
  };
  logs.unshift(newEntry);

  // Keep last 1000 entries
  if (logs.length > 1000) logs.length = 1000;

  localStorage.setItem(OCCUPANCY_LOG_KEY, JSON.stringify(logs));
}

function generateMockLog(): OccupancyLogEntry[] {
  const logs: OccupancyLogEntry[] = [];
  const now = new Date();

  // Generate some sample log entries for the past week
  for (let i = 0; i < 50; i++) {
    const timestamp = new Date(now.getTime() - i * 3600000); // Each hour back
    const occupancy = 100 + Math.floor(Math.random() * 50);
    const capacity = 500;

    logs.push({
      id: `log-${i}`,
      timestamp,
      area: 'property',
      occupancy,
      capacity,
      percentage: Math.round((occupancy / capacity) * 100),
      event: i % 3 === 0 ? 'check-in' : i % 3 === 1 ? 'check-out' : 'snapshot',
    });
  }

  return logs;
}

export function generateOccupancyReport(startDate: Date, endDate: Date): {
  period: { start: Date; end: Date };
  peakOccupancy: { value: number; timestamp: Date };
  averageOccupancy: number;
  timesAtWarning: number;
  timesAtCapacity: number;
  entries: OccupancyLogEntry[];
} {
  const logs = getOccupancyLog().filter(
    l => l.timestamp >= startDate && l.timestamp <= endDate && l.area === 'property'
  );

  const settings = getOccupancySettings();

  let peakOccupancy = { value: 0, timestamp: new Date() };
  let totalOccupancy = 0;
  let timesAtWarning = 0;
  let timesAtCapacity = 0;

  logs.forEach(log => {
    if (log.occupancy > peakOccupancy.value) {
      peakOccupancy = { value: log.occupancy, timestamp: log.timestamp };
    }
    totalOccupancy += log.occupancy;
    if (log.percentage >= settings.warningThreshold) timesAtWarning++;
    if (log.percentage >= 100) timesAtCapacity++;
  });

  return {
    period: { start: startDate, end: endDate },
    peakOccupancy,
    averageOccupancy: logs.length > 0 ? Math.round(totalOccupancy / logs.length) : 0,
    timesAtWarning,
    timesAtCapacity,
    entries: logs,
  };
}
