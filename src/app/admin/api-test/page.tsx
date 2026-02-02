'use client';

import { useState } from 'react';

interface TestResult {
  test: string;
  status: number;
  expected: number;
  pass: boolean;
  response: unknown;
}

export default function ApiTestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [testing, setTesting] = useState(false);

  const runTests = async () => {
    setTesting(true);
    const testResults: TestResult[] = [];

    // Test 1: Missing required fields (400)
    try {
      const r1 = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const d1 = await r1.json();
      testResults.push({
        test: 'Missing required fields',
        status: r1.status,
        expected: 400,
        pass: r1.status === 400 && d1.error?.code === 'VALIDATION_ERROR',
        response: d1,
      });
    } catch (e) {
      testResults.push({
        test: 'Missing required fields',
        status: 0,
        expected: 400,
        pass: false,
        response: String(e),
      });
    }

    // Test 2: Invalid date format (400)
    try {
      const r2 = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: 'Test User',
          start_at: 'invalid-date',
        }),
      });
      const d2 = await r2.json();
      testResults.push({
        test: 'Invalid date format',
        status: r2.status,
        expected: 400,
        pass: r2.status === 400 && d2.error?.details?.[0]?.field === 'start_at',
        response: d2,
      });
    } catch (e) {
      testResults.push({
        test: 'Invalid date format',
        status: 0,
        expected: 400,
        pass: false,
        response: String(e),
      });
    }

    // Test 3: Non-existent resource (404)
    try {
      const r3 = await fetch('/api/bookings?id=nonexistent-booking-123');
      const d3 = await r3.json();
      testResults.push({
        test: 'Non-existent resource',
        status: r3.status,
        expected: 404,
        pass: r3.status === 404 && d3.error?.code === 'NOT_FOUND',
        response: d3,
      });
    } catch (e) {
      testResults.push({
        test: 'Non-existent resource',
        status: 0,
        expected: 404,
        pass: false,
        response: String(e),
      });
    }

    // Test 4: Invalid email format (400)
    try {
      const r4 = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: 'Test User',
          guest_email: 'not-an-email',
        }),
      });
      const d4 = await r4.json();
      testResults.push({
        test: 'Invalid email format',
        status: r4.status,
        expected: 400,
        pass: r4.status === 400 && d4.error?.details?.[0]?.field === 'guest_email',
        response: d4,
      });
    } catch (e) {
      testResults.push({
        test: 'Invalid email format',
        status: 0,
        expected: 400,
        pass: false,
        response: String(e),
      });
    }

    // Test 5: Invalid date range (400) - end before start
    try {
      const r5 = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: 'Test User',
          start_at: '2026-01-15',
          end_at: '2026-01-10',
        }),
      });
      const d5 = await r5.json();
      testResults.push({
        test: 'Invalid date range (end before start)',
        status: r5.status,
        expected: 400,
        pass: r5.status === 400 && d5.error?.details?.[0]?.field === 'end_at',
        response: d5,
      });
    } catch (e) {
      testResults.push({
        test: 'Invalid date range',
        status: 0,
        expected: 400,
        pass: false,
        response: String(e),
      });
    }

    // Test 6: Successful booking creation (201)
    try {
      const r6 = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: 'Valid User',
          start_at: '2026-02-01',
          end_at: '2026-02-05',
        }),
      });
      const d6 = await r6.json();
      testResults.push({
        test: 'Successful booking creation',
        status: r6.status,
        expected: 201,
        pass: r6.status === 201 && d6.data?.id,
        response: d6,
      });
    } catch (e) {
      testResults.push({
        test: 'Successful booking creation',
        status: 0,
        expected: 201,
        pass: false,
        response: String(e),
      });
    }

    // Test 7: Availability API missing fields (400)
    try {
      const r7 = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const d7 = await r7.json();
      testResults.push({
        test: 'Availability API - missing fields',
        status: r7.status,
        expected: 400,
        pass: r7.status === 400 && d7.error?.code === 'VALIDATION_ERROR',
        response: d7,
      });
    } catch (e) {
      testResults.push({
        test: 'Availability API - missing fields',
        status: 0,
        expected: 400,
        pass: false,
        response: String(e),
      });
    }

    setResults(testResults);
    setTesting(false);
  };

  const passingTests = results.filter((r) => r.pass).length;
  const totalTests = results.length;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">API Error Response Tests</h1>

      <button
        onClick={runTests}
        disabled={testing}
        className="mb-6 px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50"
      >
        {testing ? 'Running Tests...' : 'Run All Tests'}
      </button>

      {results.length > 0 && (
        <div className="mb-6 p-4 rounded-lg bg-gray-100">
          <span className="text-lg font-semibold">
            Results: {passingTests}/{totalTests} tests passing
          </span>
          {passingTests === totalTests ? (
            <span className="ml-4 text-green-600 font-bold">✓ All tests pass!</span>
          ) : (
            <span className="ml-4 text-red-600 font-bold">✗ Some tests failing</span>
          )}
        </div>
      )}

      <div className="space-y-4">
        {results.map((result, i) => (
          <div
            key={i}
            className={`p-4 rounded-lg border ${
              result.pass
                ? 'border-green-300 bg-green-50'
                : 'border-red-300 bg-red-50'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{result.test}</h3>
              <span className={result.pass ? 'text-green-600' : 'text-red-600'}>
                {result.pass ? '✓ PASS' : '✗ FAIL'}
              </span>
            </div>
            <div className="text-sm text-gray-600 mb-2">
              Status: <span className="font-mono">{result.status}</span> (expected:{' '}
              {result.expected})
            </div>
            <details className="mt-2">
              <summary className="cursor-pointer text-sm text-gray-500">
                View Response
              </summary>
              <pre className="mt-2 p-2 bg-gray-800 text-green-400 rounded text-xs overflow-auto">
                {JSON.stringify(result.response, null, 2)}
              </pre>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}
