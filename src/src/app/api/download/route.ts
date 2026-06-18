import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier, validateOrigin } from '@/lib/rate-limit';
import { validateUrlForSSRF, sanitizeErrorMessage } from '@/lib/ssrf-protection';

// C6: Max file size for downloads (50MB)
const MAX_DOWNLOAD_SIZE = 50 * 1024 * 1024;

export async function GET(request: NextRequest) {
  try {
    // C3: Rate limiting check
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

    // C3: Origin check
    if (!validateOrigin(request)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid origin' },
        { status: 403 }
      );
    }

    const url = request.nextUrl.searchParams.get('url');
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    let validUrl: URL;
    try {
      validUrl = new URL(url);
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    // SSRF protection: validate URL before fetching
    const ssrfCheck = validateUrlForSSRF(validUrl.href);
    if (!ssrfCheck.valid) {
      return NextResponse.json({ error: ssrfCheck.reason }, { status: 403 });
    }

    // C6: Check Content-Length with HEAD request before downloading
    try {
      const headResponse = await fetch(validUrl.href, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        signal: AbortSignal.timeout(10000),
      });
      const contentLength = headResponse.headers.get('content-length');
      if (contentLength && parseInt(contentLength, 10) > MAX_DOWNLOAD_SIZE) {
        return NextResponse.json(
          { error: `File too large: ${contentLength} bytes exceeds the ${(MAX_DOWNLOAD_SIZE / 1024 / 1024).toFixed(0)}MB download limit` },
          { status: 413 }
        );
      }
    } catch {
      // HEAD request may not be supported; proceed with GET and check during download
    }

    const response = await fetch(validUrl.href, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Failed to download: ${response.status}` }, { status: response.status });
    }

    // C6: Check Content-Length from actual response
    const contentLengthHeader = response.headers.get('content-length');
    if (contentLengthHeader && parseInt(contentLengthHeader, 10) > MAX_DOWNLOAD_SIZE) {
      return NextResponse.json(
        { error: `File too large: exceeds the ${(MAX_DOWNLOAD_SIZE / 1024 / 1024).toFixed(0)}MB download limit` },
        { status: 413 }
      );
    }

    // C6: Read response with size tracking
    const reader = response.body?.getReader();
    if (!reader) {
      return NextResponse.json({ error: 'Failed to read response' }, { status: 500 });
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > MAX_DOWNLOAD_SIZE) {
          reader.cancel();
          return NextResponse.json(
            { error: `File too large: exceeds the ${(MAX_DOWNLOAD_SIZE / 1024 / 1024).toFixed(0)}MB download limit` },
            { status: 413 }
          );
        }
        chunks.push(value);
      }
    }

    // Combine chunks
    const totalSize = chunks.reduce((acc, chunk) => acc + chunk.byteLength, 0);
    const blob = new Uint8Array(totalSize);
    let offset = 0;
    for (const chunk of chunks) {
      blob.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    
    // Try to get filename from URL or Content-Disposition
    let filename = validUrl.pathname.split('/').pop() || 'download';
    const disposition = response.headers.get('content-disposition');
    if (disposition) {
      const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (match) filename = match[1].replace(/['"]/g, '');
    }

    return new NextResponse(blob, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': totalSize.toString(),
      },
    });
  } catch (error) {
    const message = sanitizeErrorMessage(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
