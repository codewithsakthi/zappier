"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
    
    fetch('/api/workflows', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setWorkflows(data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Workflows</h1>
          <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
            Create and manage your automation workflows
          </p>
        </div>
        <Link href="/dashboard/workflows/new" className="btn-primary flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Workflow
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Workflows', value: workflows.length, color: 'var(--accent-primary)' },
          { label: 'Active', value: workflows.filter(w => w.state === 'active').length, color: 'var(--success)' },
          { label: 'Inactive', value: workflows.filter(w => w.state !== 'active').length, color: 'var(--text-muted)' },
        ].map(stat => (
          <div key={stat.label} className="card p-5">
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
            <p className="text-2xl font-bold" style={{ color: stat.color }}>{loading ? '—' : stat.value}</p>
          </div>
        ))}
      </div>

      {/* Workflows list */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-5 rounded w-48 mb-3" style={{ background: 'var(--bg-elevated)' }} />
              <div className="h-4 rounded w-32" style={{ background: 'var(--bg-elevated)' }} />
            </div>
          ))}
        </div>
      ) : workflows.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(108,92,231,0.1)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>No workflows yet</h3>
          <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>Create your first workflow to start automating tasks</p>
          <Link href="/dashboard/workflows/new" className="btn-primary inline-flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Your First Workflow
          </Link>
        </div>
      ) : (
        <div className="space-y-3 stagger">
          {workflows.map(wf => (
            <div key={wf.id} className="card p-5 flex items-center justify-between group cursor-pointer" onClick={() => window.location.href = `/dashboard/workflows/${wf.id}`}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(108,92,231,0.1)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{wf.name}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {wf.steps?.length || 0} steps
                    </span>
                    <span className={`badge ${wf.state === 'active' ? 'badge-success' : 'badge-warning'}`}>
                      <span className="pulse-dot" style={{ width: 6, height: 6, background: wf.state === 'active' ? 'var(--success)' : 'var(--warning)' }} />
                      {wf.state}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="btn-ghost text-sm px-3 py-1.5">View →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
