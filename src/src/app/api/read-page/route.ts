import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { validateUrlForSSRF, sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateInput, readPageRequestSchema } from '@/lib/input-validation';
import { checkRateLimit, getClientIdentifier, validateOrigin } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateResult = checkRateLimit(clientId, { maxRequests: 20, windowMs: 60_000 });
    if (rateResult.limited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateResult.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // Origin check
    if (!validateOrigin(request)) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }

    // Input validation using Zod schema
    const body = await request.json();
    const validation = validateInput(readPageRequestSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { url } = validation.data;

    // Parse URL to validate format
    let validUrl: URL;
    try {
      validUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // SSRF protection: validate URL before fetching
    const ssrfCheck = validateUrlForSSRF(validUrl.href);
    if (!ssrfCheck.valid) {
      return NextResponse.json({ error: ssrfCheck.reason }, { status: 403 });
    }

    const zai = await ZAI.create();
    const result = await zai.functions.invoke('page_reader', { url: validUrl.href });

    if (!result.data || !result.data.html) {
      return NextResponse.json({ error: 'Failed to extract page content' }, { status: 500 });
    }

    return NextResponse.json({
      title: result.data.title || '',
      url: result.data.url || validUrl.href,
      html: result.data.html,
      publishedTime: result.data.publishedTime || null,
    });
  } catch (error) {
    const message = sanitizeErrorMessage(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
