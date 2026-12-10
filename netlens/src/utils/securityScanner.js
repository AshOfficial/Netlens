export function auditApiResponse({ url = '', headers = {} } = {}) {
  const issues = [];
  let score = 100;
  const cleanUrl = typeof url === 'string' ? url.trim() : '';

  // Normalize all header keys and values so live and pasted raw headers match
  const normalizedHeaders = Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [
      key.toLowerCase().trim(),
      String(value ?? '').trim(),
    ])
  );

  const csp = normalizedHeaders['content-security-policy'] || '';
  const isPlainHttp = cleanUrl.startsWith('http://');

  if (isPlainHttp) {
    issues.push({
      severity: 'high',
      title: 'Unencrypted HTTP Connection',
      description: 'Target uses plain HTTP instead of HTTPS, exposing traffic to interception.',
      remediation: 'Enforce a 301 redirect from http:// to https:// at your reverse proxy or CDN.',
    });
    score -= 25;
  }

  if (normalizedHeaders['access-control-allow-origin'] === '*') {
    issues.push({
      severity: 'medium',
      title: 'Wildcard CORS Policy (*)',
      description: 'Any external website can read responses from this endpoint.',
      remediation: 'Access-Control-Allow-Origin: https://your-trusted-frontend.com',
    });
    score -= 15;
  }

  // Browsers ignore HSTS over plain HTTP (RFC 6797), so check on HTTPS or offline headers
  if (!isPlainHttp && !normalizedHeaders['strict-transport-security']) {
    issues.push({
      severity: 'medium',
      title: 'Missing HSTS Header',
      description: 'Strict-Transport-Security header is missing to enforce HTTPS connections.',
      remediation: 'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    });
    score -= 10;
  }

  if (!csp) {
    issues.push({
      severity: 'medium',
      title: 'Missing Content-Security-Policy (CSP)',
      description: 'No CSP header found to restrict script origins and mitigate XSS attacks.',
      remediation: "Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'none'",
    });
    score -= 15;
  }

  // Check both X-Frame-Options and modern CSP frame-ancestors to avoid false positives
  const hasFrameProtection =
    Boolean(normalizedHeaders['x-frame-options']) || csp.includes('frame-ancestors');

  if (!hasFrameProtection) {
    issues.push({
      severity: 'low',
      title: 'Missing Clickjacking Protection',
      description: 'Neither X-Frame-Options nor CSP frame-ancestors is configured.',
      remediation: 'X-Frame-Options: DENY',
    });
    score -= 10;
  }

  if (normalizedHeaders['x-content-type-options']?.toLowerCase() !== 'nosniff') {
    issues.push({
      severity: 'low',
      title: 'Missing X-Content-Type-Options',
      description: 'Missing nosniff directive allows browsers to MIME-sniff response types.',
      remediation: 'X-Content-Type-Options: nosniff',
    });
    score -= 5;
  }

  if (!normalizedHeaders['referrer-policy']) {
    issues.push({
      severity: 'low',
      title: 'Missing Referrer-Policy',
      description: 'Sensitive URL paths or query parameters may leak in outbound Referer headers.',
      remediation: 'Referrer-Policy: strict-origin-when-cross-origin',
    });
    score -= 5;
  }

  if (normalizedHeaders['server'] || normalizedHeaders['x-powered-by']) {
    issues.push({
      severity: 'low',
      title: 'Server Version Exposed',
      description: 'Server or X-Powered-By header reveals backend technology details.',
      remediation: 'Disable X-Powered-By (e.g., app.disable("x-powered-by")) and strip Server version banners.',
    });
    score -= 5;
  }

  return {
    url: cleanUrl || 'Offline Raw Headers',
    score: Math.max(score, 0),
    issues,
  };
}