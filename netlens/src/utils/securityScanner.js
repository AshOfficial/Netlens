export function auditApiResponse({ url = '', headers = {} }) {
  const issues = [];
  let score = 100;

  // Normalize all header keys to lowercase so pasted raw headers always match
  const normalizedHeaders = Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase().trim(), value])
  );

  if (url.startsWith('http://')) {
    issues.push({
      severity: 'high',
      title: 'Unencrypted HTTP Connection',
      description: 'API uses HTTP instead of HTTPS. Data can be intercepted in transit.',
    });
    score -= 25;
  }

  if (normalizedHeaders['access-control-allow-origin'] === '*') {
    issues.push({
      severity: 'moderate',
      title: 'Open CORS Policy (*)',
      description: 'Any external website can read responses from this API.',
    });
    score -= 15;
  }

  if (!normalizedHeaders['strict-transport-security']) {
    issues.push({
      severity: 'medium',
      title: 'Missing HSTS Header',
      description: 'Strict-Transport-Security header is missing to enforce HTTPS.',
    });
    score -= 10;
  }

  if (normalizedHeaders['server'] || normalizedHeaders['x-powered-by']) {
    issues.push({
      severity: 'low',
      title: 'Server Version Exposed',
      description: 'Server or X-Powered-By header reveals backend technology details.',
    });
    score -= 5;
  }

  return {
    score: Math.max(score, 0),
    issues,
  };
}