import { useState } from 'react';

const RequestForm = ({ onSend, isLoading, onAuditRaw, onClear }) => {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://');
  const [token, setToken] = useState('');
  const [body, setBody] = useState('');
  const [mode, setMode] = useState('live');
  const [rawHeaders, setRawHeaders] = useState('');
  const [rawUrl, setRawUrl] = useState('https://');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'live') {
      onSend({ method, token, body, url });
    } else {
      onAuditRaw({ url: rawUrl, rawHeaders });
    }
  };

  const handleReset = () => {
    setMethod('GET');
    setUrl('https://');
    setToken('');
    setBody('');
    setRawHeaders('');
    setRawUrl('https://');
    if (onClear) onClear();
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm text-slate-300 font-semibold">API Request</h2>
        <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setMode('live')}
            className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
              mode === 'live'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Live Request
          </button>
          <button
            type="button"
            onClick={() => setMode('raw')}
            className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
              mode === 'raw'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Paste Raw Headers
          </button>
        </div>
      </div>

      <form
        className="flex flex-col bg-slate-950/50 border border-slate-800 rounded-lg p-4"
        onSubmit={handleSubmit}
      >
        {mode === 'live' ? (
          <>
            <div className="flex gap-2">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-emerald-400"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>

              <input
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                placeholder="Enter URL"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm text-slate-300 font-semibold mb-2">
                Bearer Token
              </label>
              <input
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono placeholder:italic"
                placeholder="Enter your token (optional)"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>

            {(method === 'POST' || method === 'PUT') && (
              <div className="mt-4">
                <label className="block text-xs text-slate-400 mb-1">
                  JSON Request Body
                </label>
                <textarea
                  rows="4"
                  placeholder='{"role": "admin"}'
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 font-mono"
                />
              </div>
            )}
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Target URL (for HTTPS check)
              </label>
              <input
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100"
                placeholder="https://www.msn.com"
                type="url"
                value={rawUrl}
                onChange={(e) => setRawUrl(e.target.value)}
                required
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs text-slate-400 mb-1">
                Raw HTTP Response Headers
              </label>
              <textarea
                rows="6"
                placeholder={'Server: Apache/2.4.49\nAccess-Control-Allow-Origin: *\nX-Powered-By: PHP/7.4.3'}
                value={rawHeaders}
                onChange={(e) => setRawHeaders(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 font-mono"
              />
            </div>
          </>
        )}

        <div className="mt-4 flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            {mode === 'raw' ? 'Audit Headers' : isLoading ? 'Sending...' : 'Send'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold text-sm cursor-pointer"
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  );
};

export default RequestForm;