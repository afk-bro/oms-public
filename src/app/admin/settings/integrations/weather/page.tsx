'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Cloud,
  CloudLightning,
  ThermometerSun,
  Snowflake,
  Wind,
  Droplets,
  Flame,
  Tornado,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  Send,
  ChevronLeft,
  History,
  Users,
  Activity,
  Settings,
  XCircle,
  X,
} from 'lucide-react';
import {
  getWeatherAlerts,
  getActiveWeatherAlerts,
  getWeatherSettings,
  saveWeatherSettings,
  getCurrentWeather,
  getWeatherAlertStats,
  saveWeatherAlert,
  sendAlertNotifications,
  cancelWeatherAlert,
  getSeverityColor,
  getAlertStatusColor,
  formatAlertDate,
  type WeatherAlert,
  type WeatherSettings,
  type WeatherCondition,
  type AlertType,
  type AlertSeverity,
} from '@/lib/data/weather-alert-store';

export default function WeatherIntegrationPage() {
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<WeatherAlert[]>([]);
  const [settings, setSettings] = useState<WeatherSettings | null>(null);
  const [currentWeather, setCurrentWeather] = useState<WeatherCondition | null>(null);
  const [stats, setStats] = useState({
    totalAlerts: 0,
    activeAlerts: 0,
    totalNotifications: 0,
    alertsByType: {} as Record<AlertType, number>,
    alertsBySeverity: {} as Record<AlertSeverity, number>,
  });
  const [activeTab, setActiveTab] = useState<'alerts' | 'settings' | 'history'>('alerts');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state for creating manual alert
  const [alertForm, setAlertForm] = useState<{
    type: AlertType;
    severity: AlertSeverity;
    title: string;
    description: string;
    safetyInstructions: string;
    affectedAreas: string[];
    expiresIn: number; // hours
  }>({
    type: 'storm',
    severity: 'warning',
    title: '',
    description: '',
    safetyInstructions: '',
    affectedAreas: ['All Areas'],
    expiresIn: 8,
  });

  // Load data
  useEffect(() => {
    const loadData = () => {
      setAlerts(getWeatherAlerts());
      setActiveAlerts(getActiveWeatherAlerts());
      setSettings(getWeatherSettings());
      setCurrentWeather(getCurrentWeather());
      setStats(getWeatherAlertStats());
    };
    loadData();
  }, []);

  const handleSaveSettings = () => {
    if (settings) {
      saveWeatherSettings(settings);
      alert('Settings saved successfully!');
    }
  };

  const handleCreateAlert = () => {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + alertForm.expiresIn * 60 * 60 * 1000);

    const newAlert: WeatherAlert = {
      id: '',
      organizationSlug: 'demo-campground',
      type: alertForm.type,
      severity: alertForm.severity,
      title: alertForm.title,
      description: alertForm.description,
      status: 'active',
      safetyInstructions: alertForm.safetyInstructions,
      affectedAreas: alertForm.affectedAreas,
      issuedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      source: 'Manual Entry',
      notificationsSent: false,
      notificationCount: 0,
      createdAt: now.toISOString(),
    };

    saveWeatherAlert(newAlert);
    setAlerts(getWeatherAlerts());
    setActiveAlerts(getActiveWeatherAlerts());
    setStats(getWeatherAlertStats());
    setShowCreateModal(false);
    resetAlertForm();
    alert('Weather alert created successfully!');
  };

  const handleSendNotifications = (alertId: string) => {
    const result = sendAlertNotifications(alertId);
    if (result.success) {
      setAlerts(getWeatherAlerts());
      setActiveAlerts(getActiveWeatherAlerts());
      setStats(getWeatherAlertStats());
      alert(`Notifications sent to ${result.count} guests!`);
    }
  };

  const handleCancelAlert = (alertId: string) => {
    if (confirm('Are you sure you want to cancel this alert?')) {
      cancelWeatherAlert(alertId);
      setAlerts(getWeatherAlerts());
      setActiveAlerts(getActiveWeatherAlerts());
      setStats(getWeatherAlertStats());
    }
  };

  const resetAlertForm = () => {
    setAlertForm({
      type: 'storm',
      severity: 'warning',
      title: '',
      description: '',
      safetyInstructions: '',
      affectedAreas: ['All Areas'],
      expiresIn: 8,
    });
  };

  const alertTypeIcons: Record<AlertType, React.ReactNode> = {
    storm: <CloudLightning className="h-5 w-5" />,
    heat: <ThermometerSun className="h-5 w-5" />,
    cold: <Snowflake className="h-5 w-5" />,
    wind: <Wind className="h-5 w-5" />,
    flood: <Droplets className="h-5 w-5" />,
    fire: <Flame className="h-5 w-5" />,
    snow: <Snowflake className="h-5 w-5" />,
    tornado: <Tornado className="h-5 w-5" />,
  };

  const areaOptions = [
    'All Areas',
    'Lake Section',
    'RV Sites',
    'Tent Sites',
    'Cabins',
    'Pool Area',
    'Clubhouse',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/settings"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Weather Alerts <span className="text-base font-normal text-amber-600 dark:text-amber-400">(scaffold / mock provider)</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor weather conditions and notify guests of severe weather
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900"
        >
          <AlertTriangle className="h-4 w-4" />
          Create Manual Alert
        </button>
      </div>

      {/* Current Weather Card */}
      {currentWeather && settings && (
        <div className="rounded-xl border border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 dark:border-gray-700 dark:from-blue-900/20 dark:to-cyan-900/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/80 dark:bg-gray-800/80">
                <Cloud className="h-10 w-10 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Conditions</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {currentWeather.temperature}°F
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {currentWeather.conditions} • Feels like {currentWeather.feelsLike}°F
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="text-center">
                <Droplets className="mx-auto mb-1 h-5 w-5 text-blue-500" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {currentWeather.humidity}%
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Humidity</p>
              </div>
              <div className="text-center">
                <Wind className="mx-auto mb-1 h-5 w-5 text-gray-500" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {currentWeather.windSpeed} mph
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Wind {currentWeather.windDirection}
                </p>
              </div>
              <div className="text-center">
                <MapPin className="mx-auto mb-1 h-5 w-5 text-gray-500" />
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {settings.location.city}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {settings.location.state}
                </p>
              </div>
            </div>

            <button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
              <RefreshCw className="h-4 w-4" />
              Sync
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active Alerts</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.activeAlerts}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <History className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Alerts</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.totalAlerts}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Notifications Sent</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {stats.totalNotifications}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Activity className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">
                {settings?.enabled ? 'Active' : 'Disabled'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex gap-6">
          {[
            { id: 'alerts', label: 'Active Alerts', icon: AlertTriangle },
            { id: 'history', label: 'Alert History', icon: History },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-[#06251c] text-[#06251c] dark:border-[#c8a75a] dark:text-[#c8a75a]'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Active Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {activeAlerts.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-800">
              <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                No Active Alerts
              </h3>
              <p className="mt-1 text-gray-500 dark:text-gray-400">
                Weather conditions are currently normal. Alerts will appear here when severe weather
                is detected.
              </p>
            </div>
          ) : (
            activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-900/20"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                      {alertTypeIcons[alert.type]}
                    </div>
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                          {alert.severity.toUpperCase()}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getAlertStatusColor(alert.status)}`}>
                          {alert.status.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Source: {alert.source}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {alert.title}
                      </h3>
                      <p className="mt-1 text-gray-700 dark:text-gray-300">
                        {alert.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Issued: {formatAlertDate(alert.issuedAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Expires: {formatAlertDate(alert.expiresAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {alert.affectedAreas.join(', ')}
                        </span>
                      </div>

                      {alert.safetyInstructions && (
                        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-900/20">
                          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-400">
                            <AlertTriangle className="h-4 w-4" />
                            Safety Instructions
                          </h4>
                          <pre className="whitespace-pre-wrap text-sm text-amber-700 dark:text-amber-300">
                            {alert.safetyInstructions}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {!alert.notificationsSent ? (
                      <button
                        onClick={() => handleSendNotifications(alert.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#06251c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900"
                      >
                        <Send className="h-4 w-4" />
                        Notify Guests
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-lg bg-green-100 px-4 py-2 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        <CheckCircle2 className="h-4 w-4" />
                        {alert.notificationCount} notified
                      </span>
                    )}
                    <button
                      onClick={() => handleCancelAlert(alert.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Alert
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {alerts.filter(a => a.status !== 'active').length === 0 ? (
              <div className="p-8 text-center">
                <History className="mx-auto mb-3 h-12 w-12 text-gray-300 dark:text-gray-600" />
                <p className="text-gray-500 dark:text-gray-400">No alert history yet</p>
              </div>
            ) : (
              alerts
                .filter(a => a.status !== 'active')
                .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
                .map((alert) => (
                  <div key={alert.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                        {alertTypeIcons[alert.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.toUpperCase()}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getAlertStatusColor(alert.status)}`}>
                            {alert.status.toUpperCase()}
                          </span>
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {alert.title}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                          {alert.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <span>Issued: {formatAlertDate(alert.issuedAt)}</span>
                          <span>{alert.notificationCount} guests notified</span>
                          <span>{alert.source}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && settings && (
        <div className="max-w-2xl space-y-6">
          {/* Enable/Disable */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Weather Alert Monitoring
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enable automatic weather monitoring and alerts
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="peer sr-only"
                />
                <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
              </label>
            </div>
          </div>

          {/* Location */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
              Location Settings
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={settings.location.city}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      location: { ...settings.location, city: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={settings.location.state}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      location: { ...settings.location, state: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Alert Thresholds */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
              Alert Thresholds
            </h3>
            <div className="space-y-4">
              {[
                { key: 'enableStormAlerts', label: 'Storm Alerts', icon: CloudLightning },
                { key: 'enableHeatAlerts', label: 'Extreme Heat Alerts', icon: ThermometerSun, threshold: 'heatThresholdF', unit: '°F' },
                { key: 'enableColdAlerts', label: 'Extreme Cold Alerts', icon: Snowflake, threshold: 'coldThresholdF', unit: '°F' },
                { key: 'enableWindAlerts', label: 'High Wind Alerts', icon: Wind, threshold: 'windThresholdMph', unit: 'mph' },
                { key: 'enableFloodAlerts', label: 'Flood Alerts', icon: Droplets },
                { key: 'enableFireAlerts', label: 'Fire Weather Alerts', icon: Flame },
                { key: 'enableTornadoAlerts', label: 'Tornado Alerts', icon: Tornado },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 text-gray-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                    {item.threshold && (
                      <input
                        type="number"
                        value={(settings.alertThresholds as Record<string, number | boolean>)[item.threshold] as number}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            alertThresholds: {
                              ...settings.alertThresholds,
                              [item.threshold!]: parseInt(e.target.value),
                            },
                          })
                        }
                        className="w-20 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      />
                    )}
                    {item.unit && <span className="text-sm text-gray-500">{item.unit}</span>}
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={(settings.alertThresholds as unknown as Record<string, boolean>)[item.key]}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          alertThresholds: {
                            ...settings.alertThresholds,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="peer sr-only"
                    />
                    <div className="peer h-5 w-9 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Settings */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">
              Notification Settings
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Auto-Notify Guests
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Automatically send notifications when alerts are received
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={settings.notifications.autoNotifyGuests}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          autoNotifyGuests: e.target.checked,
                        },
                      })
                    }
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
                </label>
              </div>

              <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notify on severity level:
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'notifyOnWatch', label: 'Watch' },
                    { key: 'notifyOnWarning', label: 'Warning' },
                    { key: 'notifyOnEmergency', label: 'Emergency' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        (settings.notifications as unknown as Record<string, boolean>)[item.key]
                          ? 'border-[#06251c] bg-[#06251c]/5 text-[#06251c] dark:border-[#c8a75a] dark:bg-[#c8a75a]/10 dark:text-[#c8a75a]'
                          : 'border-gray-200 text-gray-600 dark:border-gray-600 dark:text-gray-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={(settings.notifications as unknown as Record<string, boolean>)[item.key]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            notifications: {
                              ...settings.notifications,
                              [item.key]: e.target.checked,
                            },
                          })
                        }
                        className="sr-only"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Include Safety Instructions
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Add safety guidelines to alert notifications
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={settings.notifications.includeSafetyInstructions}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          includeSafetyInstructions: e.target.checked,
                        },
                      })
                    }
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#06251c] peer-checked:after:translate-x-full dark:bg-gray-700 dark:peer-checked:bg-[#c8a75a]"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveSettings}
            className="w-full rounded-lg bg-[#06251c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0a3d2e] dark:bg-[#c8a75a] dark:text-gray-900"
          >
            Save Settings
          </button>
        </div>
      )}

      {/* Create Manual Alert Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Create Manual Weather Alert
              </h3>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetAlertForm();
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* Alert Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Alert Type
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['storm', 'heat', 'cold', 'wind', 'flood', 'fire', 'snow', 'tornado'] as AlertType[]).map(
                    (type) => (
                      <button
                        key={type}
                        onClick={() => setAlertForm({ ...alertForm, type })}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-xs transition-colors ${
                          alertForm.type === type
                            ? 'border-[#06251c] bg-[#06251c]/5 text-[#06251c] dark:border-[#c8a75a] dark:bg-[#c8a75a]/10 dark:text-[#c8a75a]'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {alertTypeIcons[type]}
                        <span className="capitalize">{type}</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Severity
                </label>
                <div className="flex gap-2">
                  {(['advisory', 'watch', 'warning', 'emergency'] as AlertSeverity[]).map(
                    (severity) => (
                      <button
                        key={severity}
                        onClick={() => setAlertForm({ ...alertForm, severity })}
                        className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          alertForm.severity === severity
                            ? getSeverityColor(severity)
                            : 'border border-gray-200 text-gray-600 dark:border-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {severity.charAt(0).toUpperCase() + severity.slice(1)}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={alertForm.title}
                  onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
                  placeholder="e.g., Severe Thunderstorm Warning"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={alertForm.description}
                  onChange={(e) => setAlertForm({ ...alertForm, description: e.target.value })}
                  placeholder="Describe the weather conditions and potential impact..."
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Safety Instructions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Safety Instructions
                </label>
                <textarea
                  value={alertForm.safetyInstructions}
                  onChange={(e) =>
                    setAlertForm({ ...alertForm, safetyInstructions: e.target.value })
                  }
                  placeholder="Enter safety instructions for guests..."
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              {/* Affected Areas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Affected Areas
                </label>
                <div className="flex flex-wrap gap-2">
                  {areaOptions.map((area) => (
                    <label
                      key={area}
                      className={`inline-flex cursor-pointer items-center rounded-lg border px-3 py-1.5 text-sm ${
                        alertForm.affectedAreas.includes(area)
                          ? 'border-[#06251c] bg-[#06251c]/5 text-[#06251c] dark:border-[#c8a75a] dark:bg-[#c8a75a]/10 dark:text-[#c8a75a]'
                          : 'border-gray-200 text-gray-600 dark:border-gray-600 dark:text-gray-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={alertForm.affectedAreas.includes(area)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAlertForm({
                              ...alertForm,
                              affectedAreas: [...alertForm.affectedAreas, area],
                            });
                          } else {
                            setAlertForm({
                              ...alertForm,
                              affectedAreas: alertForm.affectedAreas.filter((a) => a !== area),
                            });
                          }
                        }}
                        className="sr-only"
                      />
                      {area}
                    </label>
                  ))}
                </div>
              </div>

              {/* Expires In */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Expires In (hours)
                </label>
                <input
                  type="number"
                  value={alertForm.expiresIn}
                  onChange={(e) =>
                    setAlertForm({ ...alertForm, expiresIn: parseInt(e.target.value) || 8 })
                  }
                  min={1}
                  max={72}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c] dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="flex gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetAlertForm();
                }}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateAlert}
                disabled={!alertForm.title || !alertForm.description}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Create Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
