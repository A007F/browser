import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateInput, quickLinkCreateSchema, quickLinkUpdateSchema, quickLinkDeleteSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateOrigin } from '@/lib/rate-limit';

export async function GET() {
  try {
    const links = await db.customQuickLink.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(links);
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
    const validation = validateInput(quickLinkCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { name, url, color } = validation.data;

    const link = await db.customQuickLink.create({
      data: {
        name,
        url,
        color: color || 'from-teal-500 to-cyan-600',
        order: 0,
      },
    });

    return NextResponse.json(link, { status: 201 });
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
    const validation = validateInput(quickLinkUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, name, url, color, order } = validation.data;

    const data: { name?: string; url?: string; color?: string; order?: number } = {};
    if (name !== undefined) data.name = name;
    if (url !== undefined) data.url = url;
    if (color !== undefined) data.color = color;
    if (order !== undefined) data.order = order;

    const link = await db.customQuickLink.update({
      where: { id },
      data,
    });

    return NextResponse.json(link);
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
    const validation = validateInput(quickLinkDeleteSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id } = validation.data;

    await db.customQuickLink.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
