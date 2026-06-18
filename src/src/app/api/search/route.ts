import { NextRequest, NextResponse } from 'next/server';
import { sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateResult = checkRateLimit(clientId, { maxRequests: 30, windowMs: 60_000 });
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

    const query = request.nextUrl.searchParams.get('q');
    
    if (!query) {
      return NextResponse.json({ suggestions: [] });
    }

    if (query.length > 500) {
      return NextResponse.json({ error: 'Query too long' }, { status: 400 });
    }

    // Use DuckDuckGo instant answer API for search suggestions
    const response = await fetch(
      `https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) {
      return NextResponse.json({ suggestions: [query] });
    }

    const data = await response.json();
    const suggestions = Array.isArray(data) && data.length > 1 ? data[1] : [query];

    return NextResponse.json({ suggestions: suggestions.slice(0, 8) });
  } catch (error) {
    return NextResponse.json({ error: sanitizeErrorMessage(error) }, { status: 500 });
  }
}
