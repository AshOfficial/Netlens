import Navbar from './components/Navbar';
import RequestForm from './components/Requestform';
import { useState } from 'react';
import { auditApiResponse } from './utils/securityScanner';
import { demoPresets } from './utils/demoData';

const App = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [auditReport, setauditReport] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSendRequest = async ({ method, url, token, body }) => {
    setIsLoading(true);
    setResponse(null);
    setauditReport(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ method, url, token, body }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to scan target URL');
      }

      let formattedText = data.text;
      try {
        formattedText = JSON.stringify(JSON.parse(data.text), null, 2);
      } catch {
        // Keep raw HTML/text as-is for non-JSON responses
      }

      const report = auditApiResponse({ url, headers: data.headers });
      setResponse({
        status: data.status,
        headers: data.headers,
        text: formattedText,
      });
      setauditReport(report);
    } catch (err) {
      setResponse({ error: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getSeverityBadge = (severity) => {
    if (severity === 'high')
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    if (severity === 'medium' || severity === 'moderate')
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    if (severity === 'low')
      return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
  };

  const handleRunDemo = (type) => {
    const preset = demoPresets[type];
    if (!preset) return;

    const formattedText = preset.text
      ? preset.text
      : preset.body
      ? JSON.stringify(JSON.parse(preset.body), null, 2)
      : '';

    const report = auditApiResponse({ url: preset.url, headers: preset.headers });
    setResponse({
      status: preset.status,
      headers: preset.headers,
      text: formattedText,
    });
    setauditReport(report);
  };

  const handleAuditRaw = ({ url, rawHeaders }) => {
    const headers = {};
    const lines = rawHeaders
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const colonIndex = line.indexOf(':');
      const possibleKey = colonIndex > 0 ? line.slice(0, colonIndex).trim() : '';

      if (colonIndex > 0 && /^[a-zA-Z0-9-]+$/.test(possibleKey)) {
        headers[possibleKey.toLowerCase()] = line.slice(colonIndex + 1).trim();
      } else if (/^[a-zA-Z0-9-]+$/.test(line) && i + 1 < lines.length) {
        headers[line.toLowerCase()] = lines[i + 1];
        i++;
      }
    }

    const report = auditApiResponse({ url, headers });

    setResponse({
      status: 'Manual',
      headers,
      text: '// Audited from pasted raw headers (no response body)',
    });
    setauditReport(report);
  };

  const handleClear = () => {
    setResponse(null);
    setauditReport(null);
    setCopied(false);
  };

  // UPDATED: Plain-text remediation included in copied report
  const handleCopyReport = () => {
    if (!auditReport) return;

    const issuesList =
      auditReport.issues.length > 0
        ? auditReport.issues
            .map(
              (item) =>
                `- [${item.severity.toUpperCase()}] ${item.title}: ${item.description}${
                  item.remediation ? `\n  Fix: ${item.remediation}` : ''
                }`
            )
            .join('\n')
        : 'All passive header checks passed!';

    const reportText = `NetLens Security Report\nURL: ${auditReport.url || 'N/A'}\nStatus: ${response?.status || 'N/A'}\nSecurity Score: ${auditReport.score} / 100\n\nFindings:\n${issuesList}`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <Navbar onRunDemo={handleRunDemo} />

      {/* Main Split Screen: Left = Request Form, Right = Response */}
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RequestForm
          isLoading={isLoading}
          onSend={handleSendRequest}
          onAuditRaw={handleAuditRaw}
          onClear={handleClear}
        />

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-sm text-slate-300">
          {!response && <p>Click Send to test an API.</p>}
          {response?.error && <p className="text-rose-400">Error: {response.error}</p>}
          {auditReport && (
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span>Status: {response.status}</span>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${getScoreColor(auditReport.score)}`}>
                    Security Score: {auditReport.score} / 100
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                  >
                    {copied ? 'Copied!' : 'Copy Report'}
                  </button>
                </div>
              </div>

              {auditReport.issues.length === 0 && (
                <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs">
                  All passive header checks passed!
                </div>
              )}

              {auditReport.issues.map((item, index) => {
                const badgeStyle = getSeverityBadge(item.severity);

                return (
                  <div key={index} className="mt-3 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                    <span
                      className={`inline-block px-2 py-0.5 mb-1.5 text-[10px] font-semibold uppercase rounded border ${badgeStyle}`}
                    >
                      {item.severity}
                    </span>
                    <p className="text-slate-100 font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.description}</p>

                    {/* UPDATED: Remediation code snippet */}
                    {item.remediation && (
                      <code className="mt-2 block rounded bg-slate-900 border border-slate-800/80 px-2.5 py-1.5 text-xs text-emerald-300 font-mono break-all">
                        Fix: {item.remediation}
                      </code>
                    )}
                  </div>
                );
              })}

              <details className="mt-5 bg-slate-950 border border-slate-800 rounded-lg p-3">
                <summary className="cursor-pointer text-xs font-semibold uppercase text-slate-400 select-none">
                  Response Headers ({Object.keys(response.headers).length})
                </summary>
                <div className="mt-3 space-y-1.5 text-xs font-mono border-t border-slate-800 pt-2.5">
                  {Object.entries(response.headers).map(([key, value]) => (
                    <div key={key} className="break-all">
                      <span className="text-emerald-400">{key}:</span>{' '}
                      <span className="text-slate-300">{value}</span>
                    </div>
                  ))}
                </div>
              </details>

              <h3 className="mt-5 mb-2 text-xs font-semibold uppercase text-slate-400">
                Response Body
              </h3>
              <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 overflow-x-auto max-h-64">
                {response.text}
              </pre>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;