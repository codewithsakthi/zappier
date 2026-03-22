import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-gradient)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Zappier</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link href="/login" className="btn-primary text-sm">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl animated-gradient" style={{ background: 'var(--accent-gradient)' }} />
          <div className="absolute bottom-10 right-1/4 w-80 h-80 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--accent-secondary)' }} />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 animate-fade-in" style={{ background: 'rgba(108,92,231,0.1)', border: '1px solid rgba(108,92,231,0.2)' }}>
            <span className="pulse-dot" style={{ background: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>Now with Prisma 7 & BullMQ</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <span style={{ color: 'var(--text-primary)' }}>Automate </span>
            <span className="gradient-text">Everything</span>
            <br />
            <span style={{ color: 'var(--text-primary)' }}>Between Your Apps</span>
          </h1>

          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-fade-in" style={{ color: 'var(--text-secondary)', animationDelay: '200ms' }}>
            Connect webhooks, APIs, emails, and more. Build powerful multi-step workflows 
            with conditional logic — no code required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '300ms' }}>
            <Link href="/login" className="btn-primary text-base px-8 py-3 flex items-center gap-2">
              Start Building Workflows
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <a href="#features" className="btn-secondary text-base px-8 py-3">
              See How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Workflow visualization */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="card p-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-5" style={{ background: 'var(--accent-gradient)' }} />
            <div className="relative z-10 flex flex-col items-center gap-6">
              {/* Visual workflow representation */}
              <div className="flex items-center gap-4 flex-wrap justify-center">
                <div className="glass-light px-6 py-4 rounded-xl flex items-center gap-3 float" style={{ animationDelay: '0s' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,210,255,0.15)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>TRIGGER</div>
                    <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Webhook Received</div>
                  </div>
                </div>

                <svg width="32" height="2" style={{ color: 'var(--border-default)' }}><line x1="0" y1="1" x2="32" y2="1" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4"/></svg>

                <div className="glass-light px-6 py-4 rounded-xl flex items-center gap-3 float" style={{ animationDelay: '0.5s' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(108,92,231,0.15)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6c5ce7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>ACTION</div>
                    <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>HTTP Request</div>
                  </div>
                </div>

                <svg width="32" height="2" style={{ color: 'var(--border-default)' }}><line x1="0" y1="1" x2="32" y2="1" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4"/></svg>

                <div className="glass-light px-6 py-4 rounded-xl flex items-center gap-3 float" style={{ animationDelay: '1s' }}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,230,118,0.15)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00e676" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>ACTION</div>
                    <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Send Email</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4" style={{ color: 'var(--text-primary)' }}>
            Everything You Need to <span className="gradient-text">Automate</span>
          </h2>
          <p className="text-center mb-14 max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            From simple two-step workflows to complex multi-action chains with conditional logic.
          </p>

          <div className="grid md:grid-cols-3 gap-6 stagger">
            {[
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
                title: "Webhook Triggers",
                description: "Generate unique URLs. Any HTTP POST automatically kicks off your workflow pipeline.",
                color: "#00d2ff",
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6c5ce7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
                title: "HTTP Actions",
                description: "Make GET/POST requests with custom headers and body mappings from previous step data.",
                color: "#6c5ce7",
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00e676" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
                title: "Email Notifications",
                description: "Send transactional emails with SMTP. Use dynamic data from previous workflow steps.",
                color: "#00e676",
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffab40" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
                title: "Execution Logs",
                description: "Step-level logs for every execution. See input, output, errors, and timing for each step.",
                color: "#ffab40",
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff5252" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
                title: "Retry & Error Handling",
                description: "Automatic retries with exponential backoff. Failed steps are logged for debugging.",
                color: "#ff5252",
              },
              {
                icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f093fb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>,
                title: "Async Queue System",
                description: "Redis + BullMQ for reliable async processing. Handles concurrent workflows at scale.",
                color: "#f093fb",
              },
            ].map((feature) => (
              <div key={feature.title} className="card p-6 group cursor-default">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110" style={{ background: `${feature.color}15` }}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{feature.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-8" style={{ color: 'var(--text-primary)' }}>Built With</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {["Next.js 16", "TypeScript", "Tailwind CSS", "PostgreSQL", "Prisma 7", "Redis", "BullMQ", "Docker"].map(tech => (
              <div key={tech} className="glass-light px-5 py-2.5 rounded-full text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-24">
        <div className="max-w-3xl mx-auto gradient-border p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-5" style={{ background: 'var(--accent-gradient)' }} />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Ready to Automate?
            </h2>
            <p className="mb-8 max-w-lg mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Create your first workflow in minutes. Connect apps, set triggers, and let your automations run.
            </p>
            <Link href="/login" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2">
              Get Started Free
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8" style={{ borderTop: '1px solid var(--border-default)' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: 'var(--accent-gradient)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Zappier</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Zappier. Production-ready automation.
          </p>
        </div>
      </footer>
    </div>
  );
}
