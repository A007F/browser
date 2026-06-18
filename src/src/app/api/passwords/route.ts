import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { encrypt } from '@/lib/crypto-utils';
import { validateInput, passwordCreateSchema, passwordUpdateSchema, passwordDeleteSchema } from '@/lib/input-validation';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateOrigin } from '@/lib/rate-limit';

export async function GET() {
  try {
    const passwords = await db.password.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(passwords);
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
    const validation = validateInput(passwordCreateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { site, username, password } = validation.data;

    // Check if skipEncryption is requested (for data sync where password is already encrypted)
    const skipEncryption = request.nextUrl.searchParams.get('skipEncryption') === 'true';
    const encryptedPassword = skipEncryption ? password : await encrypt(password);

    const entry = await db.password.create({
      data: {
        site,
        username,
        password: encryptedPassword,
      },
    });

    return NextResponse.json(entry, { status: 201 });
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
    const validation = validateInput(passwordUpdateSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id, site, username, password } = validation.data;

    const data: { site?: string; username?: string; password?: string } = {};
    if (site) data.site = site;
    if (username) data.username = username;
    if (password) {
      const skipEncryption = request.nextUrl.searchParams.get('skipEncryption') === 'true';
      data.password = skipEncryption ? password : await encrypt(password);
    }

    const entry = await db.password.update({
      where: { id },
      data,
    });

    return NextResponse.json(entry);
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
    const validation = validateInput(passwordDeleteSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const { id } = validation.data;

    await db.password.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
