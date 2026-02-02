'use client';

import { useState } from 'react';
import {
  DollarSign,
  Calculator,
  XCircle,
  Calendar,
  Info,
  Percent,
  Tag
} from 'lucide-react';

interface PriceBreakdown {
  line_items: Array<{
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
  }>;
  subtotal: number;
  taxes: Array<{
    name: string;
    rate: number;
    amount: number;
  }>;
  fees: Array<{
    name: string;
    amount: number;
  }>;
  discount?: {
    name: string;
    amount: number;
    percent?: number;
  };
  total: number;
  due_now: number;
  due_later: number;
}

interface PricingResult {
  price_breakdown: PriceBreakdown;
  pricing_rule_applied?: {
    id: string;
    name: string;
    base_rate: number;
    weekend_multiplier?: number;
    min_nights_for_discount?: number;
    discount_percent?: number;
    extra_guest_fee?: number;
  };
  warnings?: Array<{
    code: string;
    message: string;
  }>;
}

export default function PricingTestPage() {
  const [organizationId] = useState('org-1');
  const [resourceId] = useState('res-premium');
  const [startDate, setStartDate] = useState('2026-01-05'); // Monday
  const [endDate, setEndDate] = useState('2026-01-07'); // Wednesday (2 nights)
  const [guestCountAdults, setGuestCountAdults] = useState(2);
  const [guestCountChildren, setGuestCountChildren] = useState(0);
  const [result, setResult] = useState<PricingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_id: organizationId,
          resource_id: resourceId,
          start_at: `${startDate}T15:00:00Z`, // Check-in 3pm
          end_at: `${endDate}T11:00:00Z`, // Check-out 11am
          guest_count_adults: guestCountAdults,
          guest_count_children: guestCountChildren,
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error.message);
      } else {
        setResult(data.data);
      }
    } catch (err) {
      setError('Failed to calculate pricing');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Test scenarios matching Test #34 steps
  const testScenarios = [
    {
      name: 'Test #1: Mon-Wed weeknights (2 nights)',
      description: 'Base price $100/night × 2 = $200',
      params: { startDate: '2026-01-05', endDate: '2026-01-07', guests: 2 },
      expected: '$200 base',
    },
    {
      name: 'Test #2: Fri-Sun weekend (2 nights)',
      description: 'Weekend multiplier 1.5× applies. $100 × 1.5 × 2 = $300',
      params: { startDate: '2026-01-09', endDate: '2026-01-11', guests: 2 },
      expected: '$300 base',
    },
    {
      name: 'Test #3: Summer season (July)',
      description: 'Summer base rate $120/night. Mon-Wed = $240',
      params: { startDate: '2026-07-06', endDate: '2026-07-08', guests: 2 },
      expected: '$240 base',
    },
    {
      name: 'Test #4: Summer weekend (July Fri-Sun)',
      description: 'Summer $120 × 1.5 weekend = $180/night × 2 = $360',
      params: { startDate: '2026-07-10', endDate: '2026-07-12', guests: 2 },
      expected: '$360 base',
    },
    {
      name: 'Test #5: Extra guests (6 guests, capacity 4)',
      description: '2 extra guests × $15/guest × 2 nights = $30 extra',
      params: { startDate: '2026-01-05', endDate: '2026-01-07', guests: 6 },
      expected: '$230 base',
    },
    {
      name: 'Test #6: 7-night stay (10% discount)',
      description: '7 nights @ $100 = $700 - 10% = $630',
      params: { startDate: '2026-01-05', endDate: '2026-01-12', guests: 2 },
      expected: '$630 base (after discount)',
    },
    {
      name: 'Test #7: 5-night stay (no discount)',
      description: '5 nights @ $100 = $500 (discount requires 7+ nights)',
      params: { startDate: '2026-01-05', endDate: '2026-01-10', guests: 2 },
      expected: '$500 base',
    },
  ];

  const runTestScenario = (scenario: typeof testScenarios[0]) => {
    setStartDate(scenario.params.startDate);
    setEndDate(scenario.params.endDate);
    setGuestCountAdults(scenario.params.guests);
    setGuestCountChildren(0);
  };

  // Get day of week name
  const getDayName = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Pricing Engine Test
        </h1>
        <p className="text-gray-600">
          Test the pricing engine calculations with weekend multipliers and discounts (Test #34)
        </p>
      </div>

      {/* Test Scenarios */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <h2 className="text-lg font-semibold text-green-900 mb-3 flex items-center gap-2">
          <Info className="w-5 h-5" />
          Test Scenarios
        </h2>
        <div className="grid md:grid-cols-2 gap-2">
          {testScenarios.map((scenario, idx) => (
            <button
              key={idx}
              onClick={() => runTestScenario(scenario)}
              className="w-full text-left p-3 bg-white rounded-lg border border-green-200 hover:border-green-400 hover:bg-green-50 transition-colors"
            >
              <div className="font-medium text-green-900 text-sm">{scenario.name}</div>
              <div className="text-xs text-gray-600">{scenario.description}</div>
              <div className="text-xs text-green-700 mt-1 font-semibold">{scenario.expected}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Calculator Form */}
      <div className="bg-white border rounded-lg p-6 mb-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Calculate Pricing
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Check-in Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <span className="text-xs text-gray-500">{getDayName(startDate)}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Check-out Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <span className="text-xs text-gray-500">{getDayName(endDate)}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adults
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={guestCountAdults}
              onChange={(e) => setGuestCountAdults(parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Children
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={guestCountChildren}
              onChange={(e) => setGuestCountChildren(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        <button
          onClick={handleCalculate}
          disabled={loading}
          className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              Calculating...
            </>
          ) : (
            <>
              <DollarSign className="w-4 h-4" />
              Calculate Price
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
          {/* Price Summary */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="text-2xl font-bold text-green-900">
                  ${result.price_breakdown.total.toFixed(2)}
                </h3>
                <p className="text-green-700">Total Price (including tax)</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-white p-3 rounded-lg">
                <div className="text-lg font-bold text-gray-900">
                  ${result.price_breakdown.subtotal.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Subtotal</div>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <div className="text-lg font-bold text-gray-900">
                  ${result.price_breakdown.taxes.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Taxes (8%)</div>
              </div>
              <div className="bg-white p-3 rounded-lg">
                <div className="text-lg font-bold text-green-700">
                  ${result.price_breakdown.due_now.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">Due Now</div>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-600" />
              Price Breakdown
            </h3>
            <div className="space-y-3">
              {result.price_breakdown.line_items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div>
                    <div className="font-medium">{item.description}</div>
                    <div className="text-sm text-gray-500">
                      {item.quantity} × ${item.unit_price.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-semibold">${item.total.toFixed(2)}</div>
                </div>
              ))}

              {/* Discount */}
              {result.price_breakdown.discount && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100 text-green-600">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4" />
                    <div>
                      <div className="font-medium">{result.price_breakdown.discount.name}</div>
                    </div>
                  </div>
                  <div className="font-semibold">-${result.price_breakdown.discount.amount.toFixed(2)}</div>
                </div>
              )}

              {/* Subtotal */}
              <div className="flex justify-between items-center py-2 font-medium">
                <div>Subtotal</div>
                <div>${result.price_breakdown.subtotal.toFixed(2)}</div>
              </div>

              {/* Taxes */}
              {result.price_breakdown.taxes.map((tax, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 text-gray-600">
                  <div>{tax.name} ({(tax.rate * 100).toFixed(0)}%)</div>
                  <div>${tax.amount.toFixed(2)}</div>
                </div>
              ))}

              {/* Total */}
              <div className="flex justify-between items-center py-3 border-t-2 border-gray-900 text-lg font-bold">
                <div>Total</div>
                <div>${result.price_breakdown.total.toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Pricing Rule Applied */}
          {result.pricing_rule_applied && (
            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-blue-600" />
                Pricing Rule Applied
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="font-medium text-blue-900">
                  {result.pricing_rule_applied.name}
                </div>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Base Rate</div>
                    <div className="font-semibold">${result.pricing_rule_applied.base_rate}/night</div>
                  </div>
                  {result.pricing_rule_applied.weekend_multiplier && (
                    <div>
                      <div className="text-gray-500">Weekend Multiplier</div>
                      <div className="font-semibold">{result.pricing_rule_applied.weekend_multiplier}×</div>
                    </div>
                  )}
                  {result.pricing_rule_applied.min_nights_for_discount && (
                    <div>
                      <div className="text-gray-500">Discount Threshold</div>
                      <div className="font-semibold">{result.pricing_rule_applied.min_nights_for_discount}+ nights</div>
                    </div>
                  )}
                  {result.pricing_rule_applied.discount_percent && (
                    <div>
                      <div className="text-gray-500">Discount</div>
                      <div className="font-semibold">{result.pricing_rule_applied.discount_percent}%</div>
                    </div>
                  )}
                  {result.pricing_rule_applied.extra_guest_fee && (
                    <div>
                      <div className="text-gray-500">Extra Guest Fee</div>
                      <div className="font-semibold">${result.pricing_rule_applied.extra_guest_fee}/guest/night</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Warnings */}
          {result.warnings && result.warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h3 className="font-medium text-amber-900 mb-2">Warnings</h3>
              {result.warnings.map((warning, idx) => (
                <div key={idx} className="text-sm text-amber-700">
                  {warning.message}
                </div>
              ))}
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

      {/* Pricing Rules Reference */}
      <div className="mt-8 bg-gray-50 border rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Pricing Rules Reference</h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white p-4 rounded-lg border">
            <h3 className="font-medium mb-2 text-blue-700">Standard Rate (Default)</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Base: $100/night</li>
              <li>Weekend multiplier: 1.5×</li>
              <li>7+ nights: 10% discount</li>
              <li>Extra guest: $15/night</li>
              <li>Base capacity: 4 guests</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <h3 className="font-medium mb-2 text-amber-700">Summer Season (Jun-Aug)</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Base: $120/night</li>
              <li>Weekend multiplier: 1.5×</li>
              <li>7+ nights: 10% discount</li>
              <li>Extra guest: $20/night</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <h3 className="font-medium mb-2 text-red-700">Holiday Peak (December)</h3>
            <ul className="text-gray-600 space-y-1">
              <li>Base: $150/night</li>
              <li>Weekend multiplier: 1.25×</li>
              <li>No length discount</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          Note: Weekend nights are Friday and Saturday. Tax rate is 8%.
        </p>
      </div>
    </div>
  );
}
