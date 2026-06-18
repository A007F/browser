import { NextRequest, NextResponse } from 'next/server';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { checkRateLimit, getClientIdentifier, validateOrigin } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(req);
    const rateResult = checkRateLimit(clientId, { maxRequests: 15, windowMs: 60_000 });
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
    if (!validateOrigin(req)) {
      return NextResponse.json({ error: 'Forbidden: invalid origin' }, { status: 403 });
    }

    const query = req.nextUrl.searchParams.get('q');

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
    }

    if (query.length > 500) {
      return NextResponse.json({ error: 'Query too long' }, { status: 400 });
    }

    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    const searchResults = await zai.functions.invoke('web_search', {
      query: query.trim(),
      num: 10,
    });

    const results = Array.isArray(searchResults)
      ? searchResults.map((item) => ({
          title: item.name || '',
          url: item.url || '',
          snippet: item.snippet || '',
        }))
      : [];

    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      { error: sanitizeErrorMessage(error) },
      { status: 500 }
    );
  }
}
