import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateInput, tabGroupCreateSchema, tabGroupUpdateSchema, tabGroupDeleteSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateOrigin } from '@/lib/rate-limit';

export async function GET() {
  try {
    const groups = await db.tabGroup.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(groups);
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
    const validation = validateInput(tabGroupCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { name, color, collapsed } = validation.data;

    const group = await db.tabGroup.create({
      data: {
        name,
        color,
        collapsed: collapsed ?? false,
        order: 0,
      },
    });

    return NextResponse.json(group, { status: 201 });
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
    const validation = validateInput(tabGroupUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, name, color, collapsed, order } = validation.data;

    const data: { name?: string; color?: string; collapsed?: boolean; order?: number } = {};
    if (name !== undefined) data.name = name;
    if (color !== undefined) data.color = color;
    if (collapsed !== undefined) data.collapsed = collapsed;
    if (order !== undefined) data.order = order;

    const group = await db.tabGroup.update({
      where: { id },
      data,
    });

    return NextResponse.json(group);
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
    const validation = validateInput(tabGroupDeleteSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id } = validation.data;

    await db.tabGroup.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
