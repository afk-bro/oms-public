/**
 * API Error Response Utilities
 * Provides standardized error responses for the API
 */

import { NextResponse } from 'next/server';

// Standard error codes
export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  SERVER_ERROR: 'SERVER_ERROR',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

interface ErrorDetail {
  field?: string;
  message: string;
}

interface ApiError {
  code: ErrorCode;
  message: string;
  details?: ErrorDetail[];
}

/**
 * Create a validation error response (400)
 */
export function validationError(
  message: string,
  details?: ErrorDetail[]
): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.VALIDATION_ERROR,
    message,
    details,
  };
  return NextResponse.json({ error }, { status: 400 });
}

/**
 * Create a not found error response (404)
 */
export function notFoundError(resource: string, identifier?: string): NextResponse {
  const message = identifier
    ? `${resource} with identifier '${identifier}' not found`
    : `${resource} not found`;
  const error: ApiError = {
    code: ErrorCodes.NOT_FOUND,
    message,
  };
  return NextResponse.json({ error }, { status: 404 });
}

/**
 * Create an unauthorized error response (401)
 */
export function unauthorizedError(message = 'Authentication required'): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.UNAUTHORIZED,
    message,
  };
  return NextResponse.json({ error }, { status: 401 });
}

/**
 * Create a forbidden error response (403)
 */
export function forbiddenError(message = 'Insufficient permissions'): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.FORBIDDEN,
    message,
  };
  return NextResponse.json({ error }, { status: 403 });
}

/**
 * Create a conflict error response (409)
 */
export function conflictError(message: string): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.CONFLICT,
    message,
  };
  return NextResponse.json({ error }, { status: 409 });
}

/**
 * Create a rate limited error response (429)
 */
export function rateLimitedError(
  retryAfterSeconds: number,
  message = 'Too many requests'
): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.RATE_LIMITED,
    message,
  };
  return NextResponse.json({ error }, {
    status: 429,
    headers: {
      'Retry-After': String(retryAfterSeconds),
      'X-RateLimit-Reset': String(Math.floor(Date.now() / 1000) + retryAfterSeconds),
    },
  });
}

/**
 * Create a server error response (500)
 */
export function serverError(message = 'Internal server error'): NextResponse {
  const error: ApiError = {
    code: ErrorCodes.SERVER_ERROR,
    message,
  };
  return NextResponse.json({ error }, { status: 500 });
}

/**
 * Validate required fields and return error if any are missing
 */
export function validateRequiredFields<T extends Record<string, unknown>>(
  data: T,
  requiredFields: (keyof T)[]
): NextResponse | null {
  const missingFields: ErrorDetail[] = [];

  for (const field of requiredFields) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      missingFields.push({
        field: String(field),
        message: `${String(field)} is required`,
      });
    }
  }

  if (missingFields.length > 0) {
    return validationError('Missing required fields', missingFields);
  }

  return null;
}

/**
 * Validate date string format (ISO 8601)
 */
export function validateDateFormat(
  value: string,
  fieldName: string
): NextResponse | null {
  if (isNaN(Date.parse(value))) {
    return validationError(
      `Invalid date format for '${fieldName}'`,
      [{ field: fieldName, message: 'Expected ISO 8601 format (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss.sssZ)' }]
    );
  }
  return null;
}

/**
 * Validate that end date is after start date
 */
export function validateDateRange(
  startAt: string,
  endAt: string
): NextResponse | null {
  if (new Date(endAt) <= new Date(startAt)) {
    return validationError('Invalid date range', [
      { field: 'end_at', message: 'End date must be after start date' },
    ]);
  }
  return null;
}

/**
 * Validate email format
 */
export function validateEmail(email: string, fieldName = 'email'): NextResponse | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return validationError(`Invalid email format for '${fieldName}'`, [
      { field: fieldName, message: 'Please provide a valid email address' },
    ]);
  }
  return null;
}

/**
 * Validate phone number format (basic validation)
 */
export function validatePhone(phone: string, fieldName = 'phone'): NextResponse | null {
  // Basic validation: at least 7 digits, may contain spaces, dashes, parentheses, plus
  const phoneRegex = /^[\d\s\-().+]{7,}$/;
  if (!phoneRegex.test(phone)) {
    return validationError(`Invalid phone format for '${fieldName}'`, [
      { field: fieldName, message: 'Please provide a valid phone number' },
    ]);
  }
  return null;
}

/**
 * Validate numeric range
 */
export function validateNumericRange(
  value: number,
  fieldName: string,
  min?: number,
  max?: number
): NextResponse | null {
  if (min !== undefined && value < min) {
    return validationError(`Invalid value for '${fieldName}'`, [
      { field: fieldName, message: `Value must be at least ${min}` },
    ]);
  }
  if (max !== undefined && value > max) {
    return validationError(`Invalid value for '${fieldName}'`, [
      { field: fieldName, message: `Value must be at most ${max}` },
    ]);
  }
  return null;
}
