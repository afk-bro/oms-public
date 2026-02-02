'use client';

// Weather Alert Integration Store
// Monitors weather conditions and notifies guests of severe weather

export type AlertSeverity = 'advisory' | 'watch' | 'warning' | 'emergency';
export type AlertType = 'storm' | 'heat' | 'cold' | 'wind' | 'flood' | 'fire' | 'snow' | 'tornado';
export type AlertStatus = 'active' | 'expired' | 'cancelled';

export interface WeatherAlert {
  id: string;
  organizationSlug: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  status: AlertStatus;
  safetyInstructions: string;
  affectedAreas: string[];
  issuedAt: string;
  expiresAt: string;
  source: string; // e.g., "National Weather Service"
  notificationsSent: boolean;
  notificationCount: number;
  createdAt: string;
}

export interface WeatherSettings {
  organizationSlug: string;
  enabled: boolean;
  location: {
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    country: string;
  };
  alertThresholds: {
    enableStormAlerts: boolean;
    enableHeatAlerts: boolean;
    heatThresholdF: number;
    enableColdAlerts: boolean;
    coldThresholdF: number;
    enableWindAlerts: boolean;
    windThresholdMph: number;
    enableFloodAlerts: boolean;
    enableFireAlerts: boolean;
    enableTornadoAlerts: boolean;
  };
  notifications: {
    autoNotifyGuests: boolean;
    notifyOnWatch: boolean;
    notifyOnWarning: boolean;
    notifyOnEmergency: boolean;
    includeSafetyInstructions: boolean;
    notificationChannels: ('email' | 'sms' | 'portal_banner')[];
  };
  apiKey?: string;
  lastSync?: string;
}

export interface WeatherCondition {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  conditions: string;
  icon: string;
  updatedAt: string;
}

const WEATHER_ALERTS_KEY = 'oms_weather_alerts';
const WEATHER_SETTINGS_KEY = 'oms_weather_settings';

// Sample weather alerts
const defaultAlerts: WeatherAlert[] = [
  {
    id: 'alert-001',
    organizationSlug: 'demo-campground',
    type: 'storm',
    severity: 'warning',
    title: 'Severe Thunderstorm Warning',
    description: 'The National Weather Service has issued a severe thunderstorm warning for the area. Expect heavy rain, lightning, and possible hail. Winds could reach 60 mph.',
    status: 'active',
    safetyInstructions: '• Seek shelter in a sturdy building or hard-topped vehicle\n• Stay away from windows and doors\n• Avoid open areas, isolated trees, and bodies of water\n• If camping in a tent, move to the clubhouse or your vehicle\n• Wait at least 30 minutes after the last thunder before resuming outdoor activities',
    affectedAreas: ['All Areas', 'Lake Section', 'Tent Sites'],
    issuedAt: '2026-01-03T10:00:00Z',
    expiresAt: '2026-01-03T18:00:00Z',
    source: 'National Weather Service',
    notificationsSent: true,
    notificationCount: 45,
    createdAt: '2026-01-03T10:05:00Z',
  },
  {
    id: 'alert-002',
    organizationSlug: 'demo-campground',
    type: 'heat',
    severity: 'advisory',
    title: 'Heat Advisory',
    description: 'High temperatures expected. Temperatures may reach 95°F with high humidity, making it feel like 105°F.',
    status: 'expired',
    safetyInstructions: '• Stay hydrated - drink plenty of water\n• Limit outdoor activities during peak heat (11am-4pm)\n• Seek air-conditioned spaces when possible\n• Check on elderly guests and young children\n• Never leave pets or children in parked vehicles',
    affectedAreas: ['All Areas'],
    issuedAt: '2026-01-01T08:00:00Z',
    expiresAt: '2026-01-01T20:00:00Z',
    source: 'National Weather Service',
    notificationsSent: true,
    notificationCount: 42,
    createdAt: '2026-01-01T08:15:00Z',
  },
  {
    id: 'alert-003',
    organizationSlug: 'demo-campground',
    type: 'wind',
    severity: 'watch',
    title: 'High Wind Watch',
    description: 'Strong winds expected later today. Gusts could reach 50 mph.',
    status: 'expired',
    safetyInstructions: '• Secure loose outdoor items\n• Check tent stakes and awnings\n• Park vehicles away from trees\n• Postpone boating activities',
    affectedAreas: ['Lake Section', 'RV Sites'],
    issuedAt: '2025-12-28T12:00:00Z',
    expiresAt: '2025-12-29T06:00:00Z',
    source: 'National Weather Service',
    notificationsSent: true,
    notificationCount: 35,
    createdAt: '2025-12-28T12:10:00Z',
  },
];

// Default settings
const defaultSettings: WeatherSettings = {
  organizationSlug: 'demo-campground',
  enabled: true,
  location: {
    latitude: 36.0726,
    longitude: -79.7920,
    city: 'Greensboro',
    state: 'North Carolina',
    country: 'USA',
  },
  alertThresholds: {
    enableStormAlerts: true,
    enableHeatAlerts: true,
    heatThresholdF: 95,
    enableColdAlerts: true,
    coldThresholdF: 32,
    enableWindAlerts: true,
    windThresholdMph: 40,
    enableFloodAlerts: true,
    enableFireAlerts: true,
    enableTornadoAlerts: true,
  },
  notifications: {
    autoNotifyGuests: true,
    notifyOnWatch: false,
    notifyOnWarning: true,
    notifyOnEmergency: true,
    includeSafetyInstructions: true,
    notificationChannels: ['email', 'portal_banner'],
  },
  lastSync: new Date().toISOString(),
};

// Sample current weather
const currentWeather: WeatherCondition = {
  temperature: 72,
  feelsLike: 75,
  humidity: 65,
  windSpeed: 8,
  windDirection: 'SW',
  conditions: 'Partly Cloudy',
  icon: 'partly-cloudy',
  updatedAt: new Date().toISOString(),
};

// Get all alerts
export function getWeatherAlerts(organizationSlug: string = 'demo-campground'): WeatherAlert[] {
  if (typeof window === 'undefined') return defaultAlerts;

  const stored = localStorage.getItem(WEATHER_ALERTS_KEY);
  if (!stored) {
    localStorage.setItem(WEATHER_ALERTS_KEY, JSON.stringify(defaultAlerts));
    return defaultAlerts.filter(a => a.organizationSlug === organizationSlug);
  }

  const alerts: WeatherAlert[] = JSON.parse(stored);
  return alerts.filter(a => a.organizationSlug === organizationSlug);
}

// Get active alerts
export function getActiveWeatherAlerts(organizationSlug: string = 'demo-campground'): WeatherAlert[] {
  const alerts = getWeatherAlerts(organizationSlug);
  return alerts.filter(a => a.status === 'active');
}

// Get alert by ID
export function getWeatherAlertById(alertId: string): WeatherAlert | null {
  const alerts = getWeatherAlerts();
  return alerts.find(a => a.id === alertId) || null;
}

// Save alert
export function saveWeatherAlert(alert: WeatherAlert): WeatherAlert {
  if (typeof window === 'undefined') return alert;

  const stored = localStorage.getItem(WEATHER_ALERTS_KEY);
  const alerts: WeatherAlert[] = stored ? JSON.parse(stored) : defaultAlerts;
  const existingIndex = alerts.findIndex(a => a.id === alert.id);

  if (existingIndex >= 0) {
    alerts[existingIndex] = alert;
  } else {
    alert.id = `alert-${Date.now()}`;
    alert.createdAt = new Date().toISOString();
    alerts.push(alert);
  }

  localStorage.setItem(WEATHER_ALERTS_KEY, JSON.stringify(alerts));
  return alert;
}

// Send notifications for alert
export function sendAlertNotifications(alertId: string): { success: boolean; count: number } {
  const alert = getWeatherAlertById(alertId);
  if (!alert) return { success: false, count: 0 };

  // Simulate sending notifications
  const count = Math.floor(Math.random() * 20) + 30; // 30-50 recipients

  alert.notificationsSent = true;
  alert.notificationCount = count;
  saveWeatherAlert(alert);

  return { success: true, count };
}

// Cancel alert
export function cancelWeatherAlert(alertId: string): void {
  const alert = getWeatherAlertById(alertId);
  if (alert) {
    alert.status = 'cancelled';
    saveWeatherAlert(alert);
  }
}

// Get settings
export function getWeatherSettings(_organizationSlug: string = 'demo-campground'): WeatherSettings {
  if (typeof window === 'undefined') return defaultSettings;

  const stored = localStorage.getItem(WEATHER_SETTINGS_KEY);
  if (!stored) {
    localStorage.setItem(WEATHER_SETTINGS_KEY, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  return JSON.parse(stored);
}

// Save settings
export function saveWeatherSettings(settings: WeatherSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WEATHER_SETTINGS_KEY, JSON.stringify(settings));
}

// Get current weather
export function getCurrentWeather(): WeatherCondition {
  return {
    ...currentWeather,
    updatedAt: new Date().toISOString(),
  };
}

// Get weather statistics
export function getWeatherAlertStats(): {
  totalAlerts: number;
  activeAlerts: number;
  totalNotifications: number;
  alertsByType: Record<AlertType, number>;
  alertsBySeverity: Record<AlertSeverity, number>;
} {
  const alerts = getWeatherAlerts();
  const activeAlerts = alerts.filter(a => a.status === 'active').length;
  const totalNotifications = alerts.reduce((sum, a) => sum + a.notificationCount, 0);

  const alertsByType: Record<AlertType, number> = {
    storm: 0, heat: 0, cold: 0, wind: 0, flood: 0, fire: 0, snow: 0, tornado: 0,
  };
  const alertsBySeverity: Record<AlertSeverity, number> = {
    advisory: 0, watch: 0, warning: 0, emergency: 0,
  };

  alerts.forEach(a => {
    alertsByType[a.type]++;
    alertsBySeverity[a.severity]++;
  });

  return {
    totalAlerts: alerts.length,
    activeAlerts,
    totalNotifications,
    alertsByType,
    alertsBySeverity,
  };
}

// Get alert type label
export function getAlertTypeLabel(type: AlertType): string {
  const labels: Record<AlertType, string> = {
    storm: 'Thunderstorm',
    heat: 'Extreme Heat',
    cold: 'Extreme Cold',
    wind: 'High Wind',
    flood: 'Flood',
    fire: 'Fire Weather',
    snow: 'Winter Storm',
    tornado: 'Tornado',
  };
  return labels[type] || type;
}

// Get alert type icon name
export function getAlertTypeIcon(type: AlertType): string {
  const icons: Record<AlertType, string> = {
    storm: 'cloud-lightning',
    heat: 'thermometer-sun',
    cold: 'thermometer-snowflake',
    wind: 'wind',
    flood: 'droplets',
    fire: 'flame',
    snow: 'snowflake',
    tornado: 'tornado',
  };
  return icons[type] || 'alert-triangle';
}

// Get severity color
export function getSeverityColor(severity: AlertSeverity): string {
  const colors: Record<AlertSeverity, string> = {
    advisory: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    watch: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    warning: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };
  return colors[severity] || colors.advisory;
}

// Get status color
export function getAlertStatusColor(status: AlertStatus): string {
  const colors: Record<AlertStatus, string> = {
    active: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    expired: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    cancelled: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  };
  return colors[status] || colors.expired;
}

// Format date
export function formatAlertDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Get weather alert history
export function getWeatherAlertHistory(): WeatherAlert[] {
  const alerts = getWeatherAlerts();
  return alerts.filter(a => a.status !== 'active').sort((a, b) =>
    new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
  );
}
