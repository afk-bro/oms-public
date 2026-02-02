'use client';

import { useState } from 'react';
import {
  CalendarDays,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Info,
  Clock,
  Ban
} from 'lucide-react';

interface AvailabilityResult {
  available: boolean;
  available_resources: Array<{
    resource_id: string;
    resource_name: string;
    resource_code: string;
    resource_type_id: string;
    capacity: number;
    base_price: number;
    attributes: Record<string, unknown>;
    availability_score: number;
  }>;
  recommended_resource_id?: string;
  blocked_by?: Array<{
    type: 'booking' | 'block' | 'rule';
    entity_id: string;
    reason: string;
    start_at: string;
    end_at: string;
  }>;
  rules_applied: Array<{
    rule_id: string;
    rule_name: string;
    rule_type: string;
    scope: string;
  }>;
}

export default function AvailabilityTestPage() {
  const [organizationId, setOrganizationId] = useState('org-1');
  const [resourceId, setResourceId] = useState('');
  const [startDate, setStartDate] = useState('2026-01-07');
  const [endDate, setEndDate] = useState('2026-01-12');
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheckAvailability = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_id: organizationId,
          start_at: `${startDate}T00:00:00Z`,
          end_at: `${endDate}T00:00:00Z`,
          resource_id: resourceId || undefined,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error.message);
      } else {
        setResult(data.data);
      }
    } catch (err) {
      setError('Failed to check availability');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Test scenarios for Test #32: Conflict Detection
  const conflictScenarios = [
    {
      name: 'Test #1: Query overlapping dates (Jan 7-12)',
      description: 'Resource A has booking Jan 5-10. Query Jan 7-12 should show conflict.',
      params: { resourceId: 'res-a1', startDate: '2026-01-07', endDate: '2026-01-12' },
    },
    {
      name: 'Test #2: Query non-overlapping dates (Jan 11-15)',
      description: 'Resource A has booking Jan 5-10. Query Jan 11-15 should be available.',
      params: { resourceId: 'res-a1', startDate: '2026-01-11', endDate: '2026-01-15' },
    },
    {
      name: 'Test #3: Query blocked dates (Jan 22-24)',
      description: 'Resource A has maintenance block Jan 20-25. Query Jan 22-24 should be blocked.',
      params: { resourceId: 'res-a1', startDate: '2026-01-22', endDate: '2026-01-24' },
    },
    {
      name: 'Test #4: Query different resource (Resource B)',
      description: 'Resource B has no booking Jan 7-12. Should be available.',
      params: { resourceId: 'res-a2', startDate: '2026-01-07', endDate: '2026-01-12' },
    },
    {
      name: 'Test #5: Check all resources (no filter)',
      description: 'Query all resources Jan 7-12. Some should be available, some blocked.',
      params: { resourceId: '', startDate: '2026-01-07', endDate: '2026-01-12' },
    },
  ];

  // Test scenarios for Test #33: Rule Precedence
  const precedenceScenarios = [
    {
      name: 'Precedence #1: Site A1 - 1 night (resource rule)',
      description: 'Site A1 has resource-specific rule: min 1 night. Query 1-night stay should be AVAILABLE.',
      params: { resourceId: 'res-a1', startDate: '2026-02-01', endDate: '2026-02-02' },
      expected: 'available',
      explanation: 'Resource-specific rule (1 night min) takes precedence over type rule (3 nights) and org rule (2 nights).',
    },
    {
      name: 'Precedence #2: Site A2 - 1 night (type rule)',
      description: 'Site A2 has NO resource-specific rule. Type rule = 3 nights. 1-night should be UNAVAILABLE.',
      params: { resourceId: 'res-a2', startDate: '2026-02-01', endDate: '2026-02-02' },
      expected: 'unavailable',
      explanation: 'Resource-type rule (3 nights min) applies since no resource-specific rule exists.',
    },
    {
      name: 'Precedence #3: Site A2 - 3 nights (type rule satisfied)',
      description: 'Site A2 type rule = 3 nights. Query 3-night stay should be AVAILABLE.',
      params: { resourceId: 'res-a2', startDate: '2026-02-01', endDate: '2026-02-04' },
      expected: 'available',
      explanation: 'Resource-type rule (3 nights min) is satisfied with 3-night booking.',
    },
    {
      name: 'Precedence #4: RV Site - 1 night (org rule)',
      description: 'RV Site has NO resource or type min_duration rule. Org rule = 2 nights. 1-night should be UNAVAILABLE.',
      params: { resourceId: 'res-rv1', startDate: '2026-02-10', endDate: '2026-02-11' },
      expected: 'unavailable',
      explanation: 'Organization-wide rule (2 nights min) applies as fallback.',
    },
    {
      name: 'Precedence #5: RV Site - 2 nights (org rule satisfied)',
      description: 'RV Site org rule = 2 nights. Query 2-night stay should be AVAILABLE.',
      params: { resourceId: 'res-rv1', startDate: '2026-02-10', endDate: '2026-02-12' },
      expected: 'available',
      explanation: 'Organization-wide rule (2 nights min) is satisfied with 2-night booking.',
    },
  ];

  const testScenarios = conflictScenarios;

  const runTestScenario = (scenario: typeof testScenarios[0]) => {
    setResourceId(scenario.params.resourceId);
    setStartDate(scenario.params.startDate);
    setEndDate(scenario.params.endDate);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Availability Engine Test
        </h1>
        <p className="text-gray-600">
          Test the availability engine conflict detection functionality (Test #32)
        </p>
      </div>

      {/* Test #32: Conflict Detection Scenarios */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <Info className="w-5 h-5" />
          Test #32: Conflict Detection Scenarios
        </h2>
        <div className="space-y-2">
          {conflictScenarios.map((scenario, idx) => (
            <button
              key={idx}
              onClick={() => runTestScenario(scenario)}
              className="w-full text-left p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <div className="font-medium text-blue-900">{scenario.name}</div>
              <div className="text-sm text-gray-600">{scenario.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Test #33: Rule Precedence Scenarios */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Test #33: Rule Precedence Scenarios
        </h2>
        <div className="mb-3 p-3 bg-white rounded-lg border border-purple-200">
          <div className="text-sm text-purple-800 font-medium mb-2">Rule Hierarchy (highest to lowest):</div>
          <div className="text-xs text-gray-600 space-y-1">
            <div>1. <span className="font-medium">Resource-specific</span>: Site A1 → min 1 night</div>
            <div>2. <span className="font-medium">Resource-type</span>: Tent Campsites → min 3 nights</div>
            <div>3. <span className="font-medium">Organization</span>: All resources → min 2 nights</div>
          </div>
        </div>
        <div className="space-y-2">
          {precedenceScenarios.map((scenario, idx) => (
            <button
              key={idx}
              onClick={() => runTestScenario(scenario)}
              className={`w-full text-left p-3 bg-white rounded-lg border hover:bg-purple-50 transition-colors ${
                scenario.expected === 'available'
                  ? 'border-green-300 hover:border-green-400'
                  : 'border-red-300 hover:border-red-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="font-medium text-purple-900">{scenario.name}</div>
                <span className={`px-2 py-0.5 text-xs rounded ${
                  scenario.expected === 'available'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  Expected: {scenario.expected}
                </span>
              </div>
              <div className="text-sm text-gray-600">{scenario.description}</div>
              <div className="text-xs text-purple-600 mt-1 italic">{scenario.explanation}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Query Form */}
      <div className="bg-white border rounded-lg p-6 mb-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Search className="w-5 h-5" />
          Check Availability
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Organization ID
            </label>
            <input
              type="text"
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Resource ID (optional)
            </label>
            <select
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">All Resources</option>
              <option value="res-a1">Site A1 (Tent Campsite)</option>
              <option value="res-a2">Site A2 (Tent Campsite)</option>
              <option value="res-rv1">RV Site 1</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        <button
          onClick={handleCheckAvailability}
          disabled={loading}
          className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              Checking...
            </>
          ) : (
            <>
              <CalendarDays className="w-4 h-4" />
              Check Availability
            </>
          )}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-medium">Error</div>
            <div className="text-sm">{error}</div>
          </div>
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="space-y-6">
          {/* Availability Status */}
          <div
            className={`border rounded-lg p-6 ${
              result.available
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-4">
              {result.available ? (
                <>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div>
                    <h3 className="text-xl font-bold text-green-900">Available</h3>
                    <p className="text-green-700">
                      {result.available_resources.length} resource(s) available for the selected dates
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-8 h-8 text-red-600" />
                  <div>
                    <h3 className="text-xl font-bold text-red-900">Not Available</h3>
                    <p className="text-red-700">
                      No resources available for the selected dates
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Recommended Resource */}
            {result.recommended_resource_id && (
              <div className="mt-4 p-3 bg-white rounded-lg border border-green-300">
                <span className="text-sm text-gray-600">Recommended:</span>
                <span className="ml-2 font-medium">
                  {result.available_resources.find(
                    (r) => r.resource_id === result.recommended_resource_id
                  )?.resource_name}
                </span>
              </div>
            )}
          </div>

          {/* Available Resources */}
          {result.available_resources.length > 0 && (
            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Available Resources ({result.available_resources.length})
              </h3>
              <div className="grid gap-4">
                {result.available_resources.map((resource) => (
                  <div
                    key={resource.resource_id}
                    className="p-4 bg-green-50 border border-green-200 rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-green-900">
                          {resource.resource_name}
                        </div>
                        <div className="text-sm text-gray-600">
                          Code: {resource.resource_code} | Capacity: {resource.capacity} guests
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-700">
                          ${resource.base_price}/night
                        </div>
                        <div className="text-xs text-gray-500">
                          Score: {resource.availability_score.toFixed(1)}
                        </div>
                      </div>
                    </div>
                    {Object.keys(resource.attributes).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(resource.attributes).map(([key, value]) => (
                          <span
                            key={key}
                            className="px-2 py-1 bg-white text-xs rounded border"
                          >
                            {key}: {String(value)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Blocked By */}
          {result.blocked_by && result.blocked_by.length > 0 && (
            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Conflicts Detected ({result.blocked_by.length})
              </h3>
              <div className="space-y-3">
                {result.blocked_by.map((block, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border ${
                      block.type === 'booking'
                        ? 'bg-amber-50 border-amber-200'
                        : block.type === 'block'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {block.type === 'booking' && (
                        <Clock className="w-4 h-4 text-amber-600" />
                      )}
                      {block.type === 'block' && (
                        <Ban className="w-4 h-4 text-red-600" />
                      )}
                      {block.type === 'rule' && (
                        <AlertTriangle className="w-4 h-4 text-blue-600" />
                      )}
                      <span className="font-medium capitalize">{block.type}</span>
                    </div>
                    <div className="text-sm text-gray-700">{block.reason}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(block.start_at).toLocaleDateString()} -{' '}
                      {new Date(block.end_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Applied Rules */}
          {result.rules_applied.length > 0 && (
            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                Rules Applied
              </h3>
              <div className="space-y-2">
                {result.rules_applied.map((rule, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-gray-50 rounded-lg border flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium">{rule.rule_name}</div>
                      <div className="text-sm text-gray-500">
                        Type: {rule.rule_type} | Scope: {rule.scope}
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {rule.rule_id}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Raw JSON */}
          <details className="bg-gray-50 border rounded-lg p-4">
            <summary className="cursor-pointer font-medium text-gray-700">
              View Raw JSON Response
            </summary>
            <pre className="mt-4 p-4 bg-gray-900 text-green-400 rounded-lg overflow-x-auto text-sm">
              {JSON.stringify(result, null, 2)}
            </pre>
          </details>
        </div>
      )}

      {/* Mock Data Reference */}
      <div className="mt-8 bg-gray-50 border rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Mock Data Reference</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <h3 className="font-medium mb-2">Resources</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Site A1 (res-a1) - Tent Campsite</li>
              <li>Site A2 (res-a2) - Tent Campsite</li>
              <li>RV Site 1 (res-rv1) - RV Site</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Existing Bookings</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Site A1: Jan 5-10, 2026 (confirmed)</li>
              <li>RV Site 1: Jan 15-18, 2026 (confirmed)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Blocks</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Site A1: Jan 20-25, 2026 (maintenance)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Availability Rules</h3>
            <ul className="text-gray-600 space-y-1">
              <li className="text-purple-700">Site A1: min 1 night (resource)</li>
              <li className="text-blue-700">Tent Campsites: min 3 nights (type)</li>
              <li className="text-gray-700">RV Sites: 24h lead time (type)</li>
              <li className="text-green-700">All: min 2 nights (org)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
