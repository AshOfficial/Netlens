export default async function handler(req, res) {
  // 1. Allow only POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Safely handle parsed or raw JSON body
  const payload =
    typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  const { url, method = 'GET', token, body } = payload;

  if (!url) {
    return res.status(400).json({ error: 'Target URL is required' });
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  //Enforce HTTP/HTTPS and block internal/private networks (SSRF protection)
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return res.status(400).json({ error: 'Only HTTP and HTTPS protocols are allowed' });
  }

  const host = parsedUrl.hostname.toLowerCase();
  const isBlockedHost =
    ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'].includes(host) ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    host.startsWith('::ffff:') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host);

  if (isBlockedHost) {
    return res.status(403).json({ error: 'Private or local network addresses are blocked' });
  }

  
  try {
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) NetLens-Security-Auditor/1.0',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchOptions = {
      method,
      headers,
      signal: AbortSignal.timeout(8000),
    };

    if ((method === 'POST' || method === 'PUT') && body) {
      headers['Content-Type'] = 'application/json';
      fetchOptions.body = body;
    }

    const targetRes = await fetch(url, fetchOptions);

    const responseHeaders = {};
    targetRes.headers.forEach((value, key) => {
      responseHeaders[key.toLowerCase()] = value;
    });

    const text = await targetRes.text();

    return res.status(200).json({
      status: targetRes.status,
      headers: responseHeaders,
      text,
    });
  } catch (err) {
    const message =
      err.name === 'TimeoutError'
        ? 'Target server timed out after 8 seconds'
        : err.message || 'Failed to reach target URL';

    return res.status(502).json({ error: message });
  }
}