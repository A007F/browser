import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier, validateOrigin } from '@/lib/rate-limit';
import { validateUrlForSSRF, sanitizeErrorMessage } from '@/lib/ssrf-protection';
import { validateInput, proxyRequestSchema } from '@/lib/input-validation';

// C6: Max response size for proxied content (5MB)
const MAX_PROXY_RESPONSE_SIZE = 5 * 1024 * 1024;

// Simple ad/tracker domain blocklist for server-side filtering
const AD_DOMAINS = [
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
  'google-analytics.com', 'googletagmanager.com', 'facebook.com/tr',
  'connect.facebook.net', 'analytics.twitter.com', 'ads.twitter.com',
  'amazon-adsystem.com', 'adnxs.com', 'adsrvr.org', 'casalemedia.com',
  'criteo.com', 'demdex.net', 'moatads.com', 'outbrain.com',
  'rubiconproject.com', 'scorecardresearch.com', 'serving-sys.com',
  'sharethis.com', 'taboola.com', 'tapad.com', 'quantserve.com',
  'pubmatic.com', 'openx.net', 'contextweb.com', 'bidswitch.net',
  'adform.net', 'agkn.com', 'adsymptotic.com', 'betrad.com',
  'bkrtx.com', 'bluekai.com', 'crwdcntrl.net', 'evidon.com',
  'eyeota.net', 'krxd.net', 'legolas-media.com', 'mathtag.com',
  'media.net', 'mediagrid.com', 'ml314.com', 'mookie1.com',
  'optimizely.com', 'pippio.com', 'rlcdn.com', 'semasio.net',
  'simpli.fi', 'smartadserver.com', 'sonobi.com', 'stripe.com',
  'tagcommander.com', 'thebrighttag.com', 'turn.com', 'undertone.com',
  'unity3d.com', 'vidible.tv', 'viglink.com', 'w55c.net',
  'advertising.com', 'atdmt.com', 'ad.doubleclick.net',
  'pagead2.googlesyndication.com', 'tpc.googlesyndication.com',
  'pixel.facebook.com', 'pixel.quantserve.com', 'pixel.wp.com',
  'stats.g.doubleclick.net', 'cms.quantserve.com',
];

// Ad-related CSS selectors to strip from HTML
const AD_SELECTORS = [
  '[class*="ad-banner"]', '[class*="ad-container"]', '[class*="ad-wrapper"]',
  '[class*="advertisement"]', '[id*="ad-banner"]', '[id*="ad-container"]',
  '[id*="google_ads"]', '[id*="AdSlot"]', 'ins.adsbygoogle',
  '.ad-slot', '.ad-unit', '.ad-placement', '.sponsored-content',
  '[class*="popunder"]', '[class*="overlay-ad"]', '[class*="interstitial"]',
  '[data-ad]', '[data-ad-slot]', '[data-ad-client]',
];

function isAdUrl(urlStr: string): boolean {
  try {
    const url = new URL(urlStr);
    const hostname = url.hostname.toLowerCase();
    return AD_DOMAINS.some(domain => hostname === domain || hostname.endsWith('.' + domain));
  } catch {
    return false;
  }
}

function stripAdsFromHtml(html: string): string {
  // Remove script tags that load from ad domains
  let cleaned = html.replace(/<script[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi, (match, src) => {
    return isAdUrl(src) ? '' : match;
  });

  // Remove iframe ad embeds
  cleaned = cleaned.replace(/<iframe[^>]*src=["']([^"']+)["'][^>]*><\/iframe>/gi, (match, src) => {
    return isAdUrl(src) ? '' : match;
  });

  // Remove img tags from ad domains (tracking pixels)
  cleaned = cleaned.replace(/<img[^>]*src=["']([^"']+)["'][^>]*\/?>/gi, (match, src) => {
    return isAdUrl(src) ? '' : match;
  });

  // Remove link tags preconnecting to ad domains
  cleaned = cleaned.replace(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/gi, (match, src) => {
    return isAdUrl(src) ? '' : match;
  });

  // Add CSS to hide known ad elements
  const adHidingCss = `<style>
${AD_SELECTORS.join(',\n')} { display: none !important; visibility: hidden !important; height: 0 !important; min-height: 0 !important; overflow: hidden !important; }
</style>`;

  if (cleaned.includes('</head>')) {
    cleaned = cleaned.replace('</head>', `${adHidingCss}</head>`);
  } else if (cleaned.includes('<body')) {
    cleaned = cleaned.replace('<body', `${adHidingCss}<body`);
  }

  return cleaned;
}

export async function POST(request: NextRequest) {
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

    // C3: Origin check — pass allowedOrigins for the proxy route
    // We allow same-origin requests (no origin header) and requests from
    // known origins (localhost, preview domains).
    if (!validateOrigin(request, undefined, { requireOrigin: false })) {
      return NextResponse.json(
        { error: 'Forbidden: invalid origin' },
        { status: 403 }
      );
    }

    // Input validation using Zod schema
    const body = await request.json();
    const validation = validateInput(proxyRequestSchema, body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { url, adBlocker } = validation.data;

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

    // Fetch with a reasonable timeout (skip HEAD request for speed)
    const response = await fetch(validUrl.href, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      signal: AbortSignal.timeout(15000),
      redirect: 'follow',
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${response.status} ${response.statusText}` },
        { status: response.status }
      );
    }

    const contentType = response.headers.get('content-type') || '';
    
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return NextResponse.json({
        type: 'non-html',
        url: validUrl.href,
        contentType,
      });
    }

    // C6: Check Content-Length from actual response
    const responseContentLength = response.headers.get('content-length');
    if (responseContentLength && parseInt(responseContentLength, 10) > MAX_PROXY_RESPONSE_SIZE) {
      return NextResponse.json(
        { error: `Response too large: exceeds the ${(MAX_PROXY_RESPONSE_SIZE / 1024 / 1024).toFixed(0)}MB limit` },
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
        if (totalBytes > MAX_PROXY_RESPONSE_SIZE) {
          reader.cancel();
          return NextResponse.json(
            { error: `Response too large: exceeds the ${(MAX_PROXY_RESPONSE_SIZE / 1024 / 1024).toFixed(0)}MB limit` },
            { status: 413 }
          );
        }
        chunks.push(value);
      }
    }

    // Combine chunks into a single string
    const decoder = new TextDecoder();
    let html = chunks.map(chunk => decoder.decode(chunk, { stream: true })).join('');
    html += decoder.decode(); // Flush any remaining bytes

    // Ad blocking: strip ads from HTML
    const adsBlocked: string[] = [];
    if (adBlocker) {
      // Count ads before stripping
      const scriptMatches = html.match(/<script[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi) || [];
      scriptMatches.forEach(match => {
        const srcMatch = match.match(/src=["']([^"']+)["']/i);
        if (srcMatch && isAdUrl(srcMatch[1])) {
          adsBlocked.push(srcMatch[1]);
        }
      });

      html = stripAdsFromHtml(html);
    }

    // Inject base tag for relative URLs
    const baseTag = `<base href="${validUrl.href}" target="_self">`;
    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${baseTag}`);
    } else if (html.includes('<html>')) {
      html = html.replace('<html>', `<html><head>${baseTag}</head>`);
    } else {
      html = `${baseTag}${html}`;
    }

    // Replace X-Frame-Options and CSP meta tags with SafeBrowse's own restrictive CSP
    html = html.replace(/<meta[^>]*http-equiv=["']X-Frame-Options["'][^>]*>/gi, '<meta http-equiv="Content-Security-Policy" content="default-src \'unsafe-inline\' \'unsafe-eval\' data: blob: https: http:; object-src \'none\'; base-uri \'none\';">');
    html = html.replace(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi, '<meta http-equiv="Content-Security-Policy" content="default-src \'unsafe-inline\' \'unsafe-eval\' data: blob: https: http:; object-src \'none\'; base-uri \'none\';">');

    // C5: Inject navigation interceptor script
    // Use '*' as postMessage target origin because the sandboxed iframe
    // may have a different effective origin than the parent.
    // Security: the parent validates incoming messages by structure/content.
    const interceptorScript = `
<script>
(function() {
  // Intercept link clicks and send to parent
  document.addEventListener('click', function(e) {
    // Walk up from the click target to find an <a> element
    var el = e.target;
    while (el && el.tagName !== 'A') {
      el = el.parentElement;
    }
    if (el && el.href) {
      e.preventDefault();
      e.stopPropagation();
      try {
        window.parent.postMessage({ type: 'navigate', url: el.href }, '*');
      } catch(err) {
        // Fallback: assign to parent location if postMessage fails
        try { window.top.location.href = el.href; } catch(e2) {}
      }
    }
  }, true);

  // Intercept form submissions (GET only — POST forms are left to the browser)
  document.addEventListener('submit', function(e) {
    var form = e.target;
    if (form && form.tagName === 'FORM' && form.method && form.method.toLowerCase() === 'get' && form.action) {
      e.preventDefault();
      try {
        var formData = new FormData(form);
        var params = new URLSearchParams(formData).toString();
        var url = form.action + (form.action.includes('?') ? '&' : '?') + params;
        window.parent.postMessage({ type: 'navigate', url: url }, '*');
      } catch(err) {}
    }
  }, true);

  // Send title updates to parent
  var titleObserver = new MutationObserver(function() {
    try {
      window.parent.postMessage({ type: 'title', title: document.title }, '*');
    } catch(err) {}
  });
  
  try {
    if (document.title) {
      window.parent.postMessage({ type: 'title', title: document.title }, '*');
    }
    var titleEl = document.querySelector('title');
    if (titleEl) {
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  } catch(err) {}

  // Also send title on DOMContentLoaded (for SPA frameworks that set title later)
  document.addEventListener('DOMContentLoaded', function() {
    try {
      if (document.title) {
        window.parent.postMessage({ type: 'title', title: document.title }, '*');
      }
    } catch(err) {}
  });

  // Intercept window.open calls to prevent popup windows
  var originalWindowOpen = window.open;
  window.open = function(url) {
    if (url) {
      try {
        window.parent.postMessage({ type: 'navigate', url: url }, '*');
      } catch(err) {}
    }
    return null;
  };
})();
</script>`;

    // Insert the interceptor before </body> or at the end
    if (html.includes('</body>')) {
      html = html.replace('</body>', `${interceptorScript}</body>`);
    } else {
      html = `${html}${interceptorScript}`;
    }

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : validUrl.hostname;

    return NextResponse.json({
      type: 'html',
      html,
      title,
      url: validUrl.href,
      adsBlocked: adsBlocked.length,
    });
  } catch (error) {
    const message = sanitizeErrorMessage(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
