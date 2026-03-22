"use client";
import { useEffect, useState } from 'react';

export default function ExecutionsPage() {
  const [executions, setExecutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
    fetch('/api/executions', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setExecutions(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      success: 'badge-success',
      failed: 'badge-error',
      running: 'badge-warning',
    };
    return map[status] || 'badge-info';
  };

  const formatDuration = (start: string, end?: string) => {
    if (!end) return '—';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Execution History</h1>
        <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
          Monitor your workflow executions and debug failures
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl" style={{ background: 'var(--bg-elevated)' }} />
                <div className="flex-1">
                  <div className="h-4 rounded w-48 mb-2" style={{ background: 'var(--bg-elevated)' }} />
                  <div className="h-3 rounded w-32" style={{ background: 'var(--bg-elevated)' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : executions.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(255,171,64,0.1)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>No executions yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Trigger a workflow via webhook to see execution logs here
          </p>
        </div>
      ) : (
        <div className="space-y-3 stagger">
          {executions.map(ex => (
            <div key={ex.id} className="card overflow-hidden">
              {/* Execution row */}
              <button
                onClick={() => setExpandedId(expandedId === ex.id ? null : ex.id)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.01] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{
                    background: ex.status === 'success' ? 'rgba(0,230,118,0.1)' : ex.status === 'failed' ? 'rgba(255,82,82,0.1)' : 'rgba(255,171,64,0.1)'
                  }}>
                    {ex.status === 'success' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    ) : ex.status === 'failed' ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    ) : (
                      <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="var(--warning)" strokeWidth="4"/><path className="opacity-75" fill="var(--warning)" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {ex.workflow?.name || 'Unknown Workflow'}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className={`badge ${statusBadge(ex.status)}`}>{ex.status}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(ex.startedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Duration</div>
                    <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatDuration(ex.startedAt, ex.completedAt)}
                    </div>
                  </div>
                  <svg
                    width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: expandedId === ex.id ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </button>

              {/* Expanded logs */}
              {expandedId === ex.id && ex.logs && ex.logs.length > 0 && (
                <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--border-default)' }}>
                  <div className="pt-4 space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Step Logs</h4>
                    {ex.logs.map((log: any, idx: number) => (
                      <div key={log.id || idx} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'var(--bg-secondary)' }}>
                        <div className={`pulse-dot mt-1.5 shrink-0 ${log.status === 'success' ? '' : ''}`} style={{
                          background: log.status === 'success' ? 'var(--success)' : 'var(--error)',
                          animation: 'none',
                        }} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                              Step {idx + 1}
                            </span>
                            <span className={`badge text-[10px] ${log.status === 'success' ? 'badge-success' : 'badge-error'}`}>
                              {log.status}
                            </span>
                          </div>
                          <p className="text-xs mt-1 break-all" style={{ color: 'var(--text-secondary)' }}>
                            {log.message}
                          </p>
                          {log.stepData && (
                            <pre className="text-xs mt-2 p-2 rounded overflow-x-auto" style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)', maxHeight: '120px' }}>
                              {(() => { try { return JSON.stringify(JSON.parse(log.stepData), null, 2); } catch { return log.stepData; } })()}
                            </pre>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
