"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const triggerOptions = [
  { value: 'webhook-trigger', label: 'Webhook', icon: '🔗', description: 'Trigger on HTTP POST' },
];

const actionOptions = [
  { value: 'http-request', label: 'HTTP Request', icon: '🌐', description: 'Make an API call' },
  { value: 'email-send', label: 'Send Email', icon: '📧', description: 'Send via SMTP' },
];

export default function NewWorkflowPage() {
  const router = useRouter();
  const [name, setName] = useState('My Workflow');
  const [saving, setSaving] = useState(false);
  const [steps, setSteps] = useState<any[]>([
    { type: 'trigger', actionId: 'webhook-trigger', config: '{}' }
  ]);

  const addAction = (actionId: string) => {
    const defaults: Record<string, string> = {
      'http-request': JSON.stringify({ url: 'https://httpbin.org/post', method: 'POST', body: '{{previousStepData}}' }, null, 2),
      'email-send': JSON.stringify({ to: 'user@example.com', subject: 'Workflow Alert', body: 'Data: {{previousStepData}}' }, null, 2),
    };
    setSteps([...steps, { type: 'action', actionId, config: defaults[actionId] || '{}' }]);
  };

  const removeStep = (idx: number) => {
    setSteps(steps.filter((_, i) => i !== idx));
  };

  const updateStep = (idx: number, field: string, value: string) => {
    const newSteps = [...steps];
    newSteps[idx] = { ...newSteps[idx], [field]: value };
    setSteps(newSteps);
  };

  const handleSave = async () => {
    setSaving(true);
    const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];

    try {
      const res = await fetch('/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, steps }),
      });

      if (res.ok) {
        router.push('/dashboard');
      } else {
        alert('Failed to save workflow');
      }
    } finally {
      setSaving(false);
    }
  };

  const getStepMeta = (step: any) => {
    const all = [...triggerOptions, ...actionOptions];
    return all.find(o => o.value === step.actionId) || { label: step.actionId, icon: '⚡', description: '' };
  };

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex-1">
          <button onClick={() => router.push('/dashboard')} className="btn-ghost text-sm px-2 py-1 mb-2 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="text-2xl font-bold bg-transparent border-none outline-none w-full"
            style={{ color: 'var(--text-primary)' }}
            placeholder="Workflow name..."
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          )}
          Save Workflow
        </button>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {steps.map((step, idx) => {
          const meta = getStepMeta(step);
          const isTrigger = step.type === 'trigger';

          return (
            <div key={idx}>
              {/* Connector line */}
              {idx > 0 && (
                <div className="flex justify-center py-1">
                  <div className="w-px h-6" style={{ background: 'var(--border-default)' }} />
                </div>
              )}

              <div className="card p-5 relative group">
                {/* Step type badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{meta.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${isTrigger ? 'badge-info' : 'badge-success'}`}>
                          {isTrigger ? 'Trigger' : `Action ${idx}`}
                        </span>
                        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{meta.label}</span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{meta.description}</p>
                    </div>
                  </div>
                  {!isTrigger && (
                    <button
                      onClick={() => removeStep(idx)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/10"
                      style={{ color: 'var(--error)' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  )}
                </div>

                {/* Integration selector (for actions) */}
                {!isTrigger && (
                  <div className="mb-4">
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Integration</label>
                    <select
                      className="input-field"
                      value={step.actionId}
                      onChange={(e) => updateStep(idx, 'actionId', e.target.value)}
                    >
                      {actionOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.icon} {opt.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Config */}
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    Configuration (JSON)
                  </label>
                  <textarea
                    className="input-field font-mono text-xs leading-relaxed"
                    style={{ minHeight: '100px', resize: 'vertical' }}
                    value={step.config}
                    onChange={(e) => updateStep(idx, 'config', e.target.value)}
                    spellCheck="false"
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Use {"{{previousStepData}}"} to reference data from the previous step
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add action buttons */}
      <div className="mt-6">
        <div className="flex justify-center py-1">
          <div className="w-px h-6" style={{ background: 'var(--border-default)' }} />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {actionOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => addAction(opt.value)}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <span>{opt.icon}</span>
              Add {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
