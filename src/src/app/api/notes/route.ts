import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateInput, noteCreateSchema, noteUpdateSchema, noteDeleteSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateOrigin } from '@/lib/rate-limit';

export async function GET() {
  try {
    const notes = await db.note.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(notes);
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
    const validation = validateInput(noteCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { content, url } = validation.data;

    const note = await db.note.create({
      data: { content, url: url || null },
    });

    return NextResponse.json(note, { status: 201 });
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
    const validation = validateInput(noteUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, content, url } = validation.data;

    const data: { content?: string; url?: string | null } = {};
    if (content !== undefined) data.content = content;
    if (url !== undefined) data.url = url || null;

    const note = await db.note.update({
      where: { id },
      data,
    });

    return NextResponse.json(note);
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
    const validation = validateInput(noteDeleteSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id } = validation.data;

    await db.note.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
