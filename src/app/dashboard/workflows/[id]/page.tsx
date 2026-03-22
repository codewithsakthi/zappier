"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

function getToken() {
  return document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1] || '';
}

export default function WorkflowDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [workflow, setWorkflow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [triggerPayload, setTriggerPayload] = useState('{\n  "message": "Hello from manual trigger"\n}');
  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [toast, setToast] = useState('');

  const fetchWorkflow = () => {
    fetch(`/api/workflows/${id}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
      .then(res => res.json())
      .then(data => { if (data.id) setWorkflow(data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWorkflow(); }, [id]);

  const toggleState = async () => {
    const newState = workflow.state === 'active' ? 'inactive' : 'active';
    const res = await fetch(`/api/workflows/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
      body: JSON.stringify({ state: newState }),
    });
    if (res.ok) {
      setWorkflow({ ...workflow, state: newState });
      showToast(`Workflow ${newState === 'active' ? 'activated' : 'paused'}`);
    }
  };

  const triggerWorkflow = async () => {
    setTriggering(true);
    try {
      let payload = {};
      try { payload = JSON.parse(triggerPayload); } catch {}
      
      const res = await fetch(`/api/workflows/${id}/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Workflow triggered! Check execution history.');
        setShowTriggerModal(false);
        // Refresh after a short delay for the worker to process  
        setTimeout(fetchWorkflow, 2000);
      } else {
        showToast(data.error || 'Failed to trigger');
      }
    } finally {
      setTriggering(false);
    }
  };

  const deleteWorkflow = async () => {
    if (!confirm('Delete this workflow? This cannot be undone.')) return;
    const res = await fetch(`/api/workflows/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` },
    });
    if (res.ok) router.push('/dashboard');
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const webhookUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/${id}` : '';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!');
  };

  const formatDuration = (start: string, end?: string) => {
    if (!end) return '—';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getStepLabel = (actionId: string) => {
    const labels: Record<string, { icon: string; name: string }> = {
      'webhook-trigger': { icon: '🔗', name: 'Webhook Trigger' },
      'http-request': { icon: '🌐', name: 'HTTP Request' },
      'email-send': { icon: '📧', name: 'Send Email' },
    };
    return labels[actionId] || { icon: '⚡', name: actionId };
  };

  if (loading) {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="h-8 w-64 rounded" style={{ background: 'var(--bg-elevated)' }} />
        <div className="card p-6 animate-pulse"><div className="h-32 rounded" style={{ background: 'var(--bg-elevated)' }} /></div>
      </div>
    );
  }

  if (!workflow) {
    return (
      <div className="card p-16 text-center">
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Workflow not found</h2>
        <button onClick={() => router.push('/dashboard')} className="btn-primary mt-4">Back to Dashboard</button>
      </div>
    );
  }

  // Sort steps: trigger first, then follow linked list
  const sortedSteps: any[] = [];
  let current = workflow.steps?.find((s: any) => s.type === 'trigger');
  const stepsMap = new Map(workflow.steps?.map((s: any) => [s.id, s]));
  while (current) {
    sortedSteps.push(current);
    current = current.nextStepId ? stepsMap.get(current.nextStepId) : null;
  }
  // Add any steps not in the chain
  workflow.steps?.forEach((s: any) => {
    if (!sortedSteps.find((ss: any) => ss.id === s.id)) sortedSteps.push(s);
  });

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-lg animate-fade-in" style={{ background: 'var(--accent-primary)', color: 'white' }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <button onClick={() => router.push('/dashboard')} className="btn-ghost text-sm px-2 py-1 mb-2 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{workflow.name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`badge ${workflow.state === 'active' ? 'badge-success' : 'badge-warning'}`}>
              <span className="pulse-dot" style={{ width: 6, height: 6, background: workflow.state === 'active' ? 'var(--success)' : 'var(--warning)' }} />
              {workflow.state}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {sortedSteps.length} steps • Created {new Date(workflow.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleState} className="btn-secondary text-sm">
            {workflow.state === 'active' ? '⏸ Pause' : '▶ Activate'}
          </button>
          <button onClick={() => setShowTriggerModal(true)} className="btn-primary text-sm flex items-center gap-1.5" disabled={workflow.state !== 'active'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Trigger
          </button>
          <button onClick={deleteWorkflow} className="btn-ghost text-sm px-3" style={{ color: 'var(--error)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>

      {/* Webhook URL */}
      <div className="card p-5 mb-6">
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>WEBHOOK URL</h3>
        <div className="flex items-center gap-2">
          <code className="flex-1 text-sm px-4 py-2.5 rounded-lg break-all" style={{ background: 'var(--bg-secondary)', color: 'var(--accent-secondary)', fontFamily: 'monospace' }}>
            POST {webhookUrl}
          </code>
          <button onClick={() => copyToClipboard(webhookUrl)} className="btn-secondary text-sm px-3 py-2.5 shrink-0">
            📋 Copy
          </button>
        </div>
        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
          Send a POST request with JSON body to this URL to trigger the workflow
        </p>
      </div>

      {/* Workflow Steps */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>WORKFLOW STEPS</h3>
        <div className="space-y-1">
          {sortedSteps.map((step, idx) => {
            const meta = getStepLabel(step.actionId);
            let config: any = {};
            try { config = JSON.parse(step.config || '{}'); } catch {}

            return (
              <div key={step.id}>
                {idx > 0 && (
                  <div className="flex justify-center py-0.5">
                    <div className="w-px h-5" style={{ background: 'var(--border-default)' }} />
                  </div>
                )}
                <div className="card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg" style={{ background: step.type === 'trigger' ? 'rgba(0,210,255,0.1)' : 'rgba(108,92,231,0.1)' }}>
                    {meta.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`badge ${step.type === 'trigger' ? 'badge-info' : 'badge-success'}`}>
                        {step.type === 'trigger' ? 'Trigger' : `Action ${idx}`}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{meta.name}</span>
                    </div>
                    {Object.keys(config).length > 0 && (
                      <div className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                        {Object.entries(config).map(([k, v]) => `${k}: ${v}`).join(' • ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Executions */}
      <div>
        <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>RECENT EXECUTIONS</h3>
        {!workflow.executions || workflow.executions.length === 0 ? (
          <div className="card p-8 text-center">
            <p style={{ color: 'var(--text-muted)' }}>No executions yet. Trigger the workflow to see results.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {workflow.executions.map((ex: any) => (
              <div key={ex.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                      background: ex.status === 'success' ? 'rgba(0,230,118,0.1)' : ex.status === 'failed' ? 'rgba(255,82,82,0.1)' : 'rgba(255,171,64,0.1)'
                    }}>
                      {ex.status === 'success' ? '✓' : ex.status === 'failed' ? '✗' : '⟳'}
                    </div>
                    <div>
                      <span className={`badge ${ex.status === 'success' ? 'badge-success' : ex.status === 'failed' ? 'badge-error' : 'badge-warning'}`}>
                        {ex.status}
                      </span>
                      <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>
                        {new Date(ex.startedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {formatDuration(ex.startedAt, ex.completedAt)}
                  </span>
                </div>
                {ex.logs && ex.logs.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {ex.logs.map((log: any, logIdx: number) => (
                      <div key={log.id} className="flex items-start gap-2 text-xs p-2 rounded" style={{ background: 'var(--bg-secondary)' }}>
                        <span style={{ color: log.status === 'success' ? 'var(--success)' : 'var(--error)' }}>
                          {log.status === 'success' ? '●' : '●'}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>{log.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual Trigger Modal */}
      {showTriggerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="card p-6 w-full max-w-md animate-fade-in" style={{ background: 'var(--bg-card)' }}>
            <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Trigger Workflow</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              Send a test payload to trigger "{workflow.name}"
            </p>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Payload (JSON)</label>
            <textarea
              className="input-field font-mono text-xs mb-4"
              style={{ minHeight: '120px', resize: 'vertical' }}
              value={triggerPayload}
              onChange={e => setTriggerPayload(e.target.value)}
              spellCheck="false"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowTriggerModal(false)} className="btn-secondary text-sm">Cancel</button>
              <button onClick={triggerWorkflow} disabled={triggering} className="btn-primary text-sm flex items-center gap-2">
                {triggering ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                )}
                Run Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
