/**
 * Booking Lock API
 *
 * Provides endpoints for managing resource locks during checkout.
 * Prevents double-booking by temporarily reserving resources.
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  acquireLock,
  releaseLock,
  extendLock,
  getActiveLocks,
  LockResult,
} from '@/lib/booking/booking-lock';

/**
 * POST - Acquire a lock on a resource
 *
 * Request body:
 * {
 *   action: 'acquire' | 'release' | 'extend',
 *   resourceId: string,
 *   organizationId: string,
 *   startDate: string,
 *   endDate: string,
 *   sessionId: string,
 *   lockId?: string (for release/extend)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, resourceId, organizationId, startDate, endDate, sessionId, lockId } = body;

    // Validate required fields based on action
    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Action is required' },
        { status: 400 }
      );
    }

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'Session ID is required' },
        { status: 400 }
      );
    }

    let result: LockResult;

    switch (action) {
      case 'acquire':
        // Validate required fields for acquire
        if (!resourceId || !organizationId || !startDate || !endDate) {
          return NextResponse.json(
            { success: false, error: 'Missing required fields for acquire: resourceId, organizationId, startDate, endDate' },
            { status: 400 }
          );
        }

        result = acquireLock(resourceId, organizationId, startDate, endDate, sessionId);

        if (!result.success) {
          return NextResponse.json(
            {
              success: false,
              error: result.error,
              conflictingBookingId: result.conflictingBookingId,
            },
            { status: 409 } // Conflict
          );
        }

        return NextResponse.json({
          success: true,
          lock: {
            id: result.lock!.id,
            resourceId: result.lock!.resourceId,
            startDate: result.lock!.startDate,
            endDate: result.lock!.endDate,
            expiresAt: result.lock!.expiresAt.toISOString(),
          },
          message: 'Resource locked successfully',
        });

      case 'release':
        if (!lockId) {
          return NextResponse.json(
            { success: false, error: 'Lock ID is required for release' },
            { status: 400 }
          );
        }

        const released = releaseLock(lockId, sessionId);

        if (!released) {
          return NextResponse.json(
            { success: false, error: 'Lock not found or already released' },
            { status: 404 }
          );
        }

        return NextResponse.json({
          success: true,
          message: 'Lock released successfully',
        });

      case 'extend':
        if (!lockId) {
          return NextResponse.json(
            { success: false, error: 'Lock ID is required for extend' },
            { status: 400 }
          );
        }

        result = extendLock(lockId, sessionId);

        if (!result.success) {
          return NextResponse.json(
            { success: false, error: result.error },
            { status: 404 }
          );
        }

        return NextResponse.json({
          success: true,
          lock: {
            id: result.lock!.id,
            expiresAt: result.lock!.expiresAt.toISOString(),
          },
          message: 'Lock extended successfully',
        });

      default:
        return NextResponse.json(
          { success: false, error: `Unknown action: ${action}` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('[Booking Lock API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET - Get active locks (admin/debug endpoint)
 *
 * Query params:
 * - organizationId: Filter by organization
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    let locks = getActiveLocks();

    // Filter by organization if specified
    if (organizationId) {
      locks = locks.filter(l => l.organizationId === organizationId);
    }

    return NextResponse.json({
      success: true,
      locks: locks.map(lock => ({
        id: lock.id,
        resourceId: lock.resourceId,
        organizationId: lock.organizationId,
        startDate: lock.startDate,
        endDate: lock.endDate,
        lockedAt: lock.lockedAt.toISOString(),
        expiresAt: lock.expiresAt.toISOString(),
        status: lock.status,
      })),
      count: locks.length,
    });
  } catch (error) {
    console.error('[Booking Lock API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
