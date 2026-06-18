import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateInput, sitePermissionCreateSchema, sitePermissionUpdateSchema, sitePermissionDeleteSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateOrigin } from '@/lib/rate-limit';

export async function GET() {
  try {
    const permissions = await db.sitePermission.findMany({
      orderBy: { lastVisited: 'desc' },
    });
    return NextResponse.json(permissions);
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!validateOrigin(request, undefined, { requireOrigin: false })) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }
    const body = await request.json();
    const validation = validateInput(sitePermissionCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const {
      domain,
      trackersBlocked,
      cookiesBlocked,
      adsBlocked,
      fingerprintProtected,
      proxyEnabled,
    } = validation.data;

    // Upsert by domain — update if exists, create if not
    const permission = await db.sitePermission.upsert({
      where: { domain },
      update: {
        trackersBlocked: trackersBlocked ?? true,
        cookiesBlocked: cookiesBlocked ?? true,
        adsBlocked: adsBlocked ?? true,
        fingerprintProtected: fingerprintProtected ?? true,
        proxyEnabled: proxyEnabled ?? false,
        lastVisited: new Date(),
      },
      create: {
        domain,
        trackersBlocked: trackersBlocked ?? true,
        cookiesBlocked: cookiesBlocked ?? true,
        adsBlocked: adsBlocked ?? true,
        fingerprintProtected: fingerprintProtected ?? true,
        proxyEnabled: proxyEnabled ?? false,
      },
    });

    return NextResponse.json(permission, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!validateOrigin(request, undefined, { requireOrigin: false })) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }
    const body = await request.json();
    const validation = validateInput(sitePermissionUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const {
      id,
      domain,
      trackersBlocked,
      cookiesBlocked,
      adsBlocked,
      fingerprintProtected,
      proxyEnabled,
    } = validation.data;

    if (!id && !domain) {
      return NextResponse.json(
        { error: 'ID or domain is required' },
        { status: 400 }
      );
    }

    const data: {
      trackersBlocked?: boolean;
      cookiesBlocked?: boolean;
      adsBlocked?: boolean;
      fingerprintProtected?: boolean;
      proxyEnabled?: boolean;
      lastVisited?: Date;
    } = {};

    if (trackersBlocked !== undefined) data.trackersBlocked = trackersBlocked;
    if (cookiesBlocked !== undefined) data.cookiesBlocked = cookiesBlocked;
    if (adsBlocked !== undefined) data.adsBlocked = adsBlocked;
    if (fingerprintProtected !== undefined) data.fingerprintProtected = fingerprintProtected;
    if (proxyEnabled !== undefined) data.proxyEnabled = proxyEnabled;
    data.lastVisited = new Date();

    const where = id ? { id } : { domain: domain! };
    const permission = await db.sitePermission.update({ where, data });

    return NextResponse.json(permission);
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!validateOrigin(request, undefined, { requireOrigin: false })) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }
    const body = await request.json();
    const validation = validateInput(sitePermissionDeleteSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, domain } = validation.data;

    if (!id && !domain) {
      return NextResponse.json(
        { error: 'ID or domain is required' },
        { status: 400 }
      );
    }

    const where = id ? { id } : { domain: domain! };
    await db.sitePermission.delete({ where });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
