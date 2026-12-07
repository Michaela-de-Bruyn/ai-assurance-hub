"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type View =
  | "Overview"
  | "AI use cases"
  | "Risk register"
  | "Controls & frameworks"
  | "Evidence register"
  | "Findings & actions"
  | "Policies & standards";

type UseCase = {
  id: string;
  name: string;
  function: string;
  owner: string;
  data: string;
  status: string;
  risk: string;
};

const USE_CASE_STORAGE_KEY = "ai-assurance-hub.use-cases.v1";

function isUseCase(value: unknown): value is UseCase {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return ["id", "name", "function", "owner", "data", "status", "risk"].every(
    (key) => typeof record[key] === "string",
  );
}

const initialUseCases: UseCase[] = [
  {
    id: "AI-001",
    name: "Customer support chatbot",
    function: "Customer experience",
    owner: "Customer Experience Lead",
    data: "Customer personal information",
    status: "Assessment in progress",
    risk: "High",
  },
  {
    id: "AI-002",
    name: "Support conversation summaries",
    function: "Operations",
    owner: "Operations Manager",
    data: "Customer conversation records",
    status: "Initial review",
    risk: "Medium",
  },
  {
    id: "AI-003",
    name: "AI-assisted developer tools",
    function: "Technology",
    owner: "Engineering Lead",
    data: "Source code and internal documentation",
    status: "Controls required",
    risk: "High",
  },
  {
    id: "AI-004",
    name: "Customer feedback analysis",
    function: "Customer experience",
    owner: "Insights Manager",
    data: "Customer feedback and support themes",
    status: "Proposed",
    risk: "Medium",
  },
];

const risks = [
  {
    id: "R-001",
    risk: "Customer information retained beyond the approved period",
    domain: "Privacy & data handling",
    owner: "Information Officer",
    level: "High",
    status: "Treatment required",
  },
  {
    id: "R-002",
    risk: "Privileged access to AI administration consoles is excessive",
    domain: "Identity & access",
    owner: "IT Manager",
    level: "High",
    status: "Evidence outstanding",
  },
  {
    id: "R-003",
    risk: "Supplier may use submitted information for model improvement",
    domain: "Third-party AI",
    owner: "Procurement",
    level: "High",
    status: "Due diligence",
  },
  {
    id: "R-004",
    risk: "AI-generated outputs may be used without human validation",
    domain: "Human oversight",
    owner: "Business Process Owner",
    level: "Medium",
    status: "Control design",
  },
];

const evidence = [
  { id: "EV-001", item: "AI Acceptable Use Policy", source: "Policy owner", status: "Draft required", date: "Not received" },
  { id: "EV-002", item: "AI supplier security assurance", source: "AI provider", status: "Outstanding", date: "Not received" },
  { id: "EV-003", item: "Data processing agreement", source: "Legal / Procurement", status: "Under review", date: "15 Nov 2026" },
  { id: "EV-004", item: "Privileged access listing", source: "IT Manager", status: "Outstanding", date: "Not received" },
];

const findings = [
  { id: "F-001", title: "AI use case has no approved business owner", severity: "High", owner: "Customer Experience", due: "To be assigned", status: "Open" },
  { id: "F-002", title: "Supplier retention and model-training terms require verification", severity: "High", owner: "Procurement", due: "To be assigned", status: "Open" },
  { id: "F-003", title: "Human review requirements are not documented", severity: "Medium", owner: "Operations", due: "To be assigned", status: "In progress" },
];

const controls = [
  { code: "GOV-01", name: "AI use-case approval and accountability", framework: "ISO 42001 · NIST AI RMF", purpose: "Ensure each AI use case has an accountable owner, approved purpose and defined boundaries." },
  { code: "DAT-01", name: "Data classification and minimisation", framework: "ISO 27001 · POPIA", purpose: "Limit information submitted to AI systems to what is necessary and authorised." },
  { code: "IAM-01", name: "Access to AI tools and administration", framework: "ISO 27001", purpose: "Restrict access based on role, business need and least privilege." },
  { code: "HUM-01", name: "Human review of AI-generated outputs", framework: "NIST AI RMF · ISO 42001", purpose: "Require appropriate validation before outputs affect customers or business decisions." },
];

const policies = [
  { title: "AI Acceptable Use Policy", description: "Defines permitted AI tools, prohibited information, user responsibilities and approval requirements.", status: "Draft required" },
  { title: "AI Data Handling Standard", description: "Sets requirements for classification, minimisation, retention, deletion and confidential information.", status: "Not started" },
  { title: "Third-Party AI Supplier Standard", description: "Defines due diligence, contract, assurance, subprocessor and ongoing monitoring requirements.", status: "Not started" },
  { title: "Human Oversight & Output Validation Procedure", description: "Defines review, escalation, correction and accountability for AI-assisted outputs.", status: "Not started" },
];

const navigation: { label: View; icon: string }[] = [
  { label: "Overview", icon: "◫" },
  { label: "AI use cases", icon: "✳" },
  { label: "Risk register", icon: "△" },
  { label: "Controls & frameworks", icon: "▤" },
  { label: "Evidence register", icon: "▧" },
  { label: "Findings & actions", icon: "↗" },
  { label: "Policies & standards", icon: "☷" },
];

function StatusPill({ children }: { children: string }) {
  const tone =
    children.toLowerCase().includes("high") ||
    children.toLowerCase().includes("outstanding") ||
    children.toLowerCase().includes("required") ||
    children.toLowerCase().includes("open")
      ? "pill pill-warning"
      : children.toLowerCase().includes("progress") ||
          children.toLowerCase().includes("review")
        ? "pill pill-blue"
        : "pill pill-neutral";
  return <span className={tone}>{children}</span>;
}

export default function Home() {
  const [activeView, setActiveView] = useState<View>("Overview");
  const [useCases, setUseCases] = useState(initialUseCases);
  const [storageReady, setStorageReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState("Loading saved records...");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    function: "",
    owner: "",
    data: "Internal business information",
  });

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(USE_CASE_STORAGE_KEY);
      if (stored !== null) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setUseCases(parsed.filter(isUseCase));
        } else {
          setStorageStatus("Saved records were invalid. Demo records loaded.");
        }
      }
    } catch {
      setStorageStatus("Browser storage is unavailable. Changes may not persist.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(USE_CASE_STORAGE_KEY, JSON.stringify(useCases));
      setStorageStatus("Saved in this browser");
    } catch {
      setStorageStatus("Could not save to this browser. Storage may be full or blocked.");
    }
  }, [useCases, storageReady]);

  const filteredUseCases = useMemo(
    () =>
      useCases.filter((item) =>
        [item.id, item.name, item.function, item.owner, item.status]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [useCases, search],
  );

  function addUseCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextId = `AI-${String(useCases.length + 1).padStart(3, "0")}`;
    setUseCases((current) => [
      ...current,
      {
        id: nextId,
        name: form.name.trim(),
        function: form.function.trim(),
        owner: form.owner.trim(),
        data: form.data,
        status: "Proposed",
        risk: "Not assessed",
      },
    ]);
    setForm({
      name: "",
      function: "",
      owner: "",
      data: "Internal business information",
    });
    setShowForm(false);
    setActiveView("AI use cases");
  }

  const pageDescriptions: Record<View, string> = {
    Overview: "A working view of AI governance, risk and assurance activities.",
    "AI use cases": "Register AI tools and use cases before they are introduced into business processes.",
    "Risk register": "Identify, assess and track information security, privacy and AI-related risks.",
    "Controls & frameworks": "Define governance controls and map them to recognised frameworks.",
    "Evidence register": "Track evidence requests, received documents, owners and review status.",
    "Findings & actions": "Record control gaps, assign actions and monitor remediation.",
    "Policies & standards": "Manage the policies and procedures that govern responsible AI use.",
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <div className="brand-name">assurance<span>hub</span></div>
            <div className="brand-subtitle">GRC WORKSPACE</div>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-card">
          <div className="workspace-avatar">C</div>
          <div className="workspace-copy">
            <strong>CapeConnect</strong>
            <span>Fictional organisation</span>
          </div>
          <span className="workspace-chevron">⌄</span>
        </div>

        <div className="nav-label">ASSESSMENT</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item ${activeView === item.label ? "active" : ""}`}
              key={item.label}
              onClick={() => setActiveView(item.label)}
              type="button"
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === "Findings & actions" ? <span className="nav-count">3</span> : null}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-dot" />
            <div>
              <strong>Simulation workspace</strong>
              <p>All records are fictional demo data.</p>
            </div>
          </div>
          <div className="user-row">
            <div className="user-avatar">MD</div>
            <div className="user-copy">
              <strong>GRC Analyst</strong>
              <span>Portfolio workspace</span>
            </div>
            <span className="user-menu">•••</span>
          </div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">CapeConnect <span>/</span> AI Assurance</div>
          <div className="topbar-right">
            <span className="environment-tag">DEMO ENVIRONMENT</span>
            <button className="help-button" type="button" aria-label="Help">?</button>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">GOVERNANCE, RISK & ASSURANCE</div>
              <h1>{activeView}</h1>
              <p>{pageDescriptions[activeView]}</p>
            </div>
            <div className="heading-actions">
              {activeView === "AI use cases" ? (
                <button className="primary-button" onClick={() => setShowForm(true)} type="button">
                  <span>＋</span> Register use case
                </button>
              ) : (
                <button className="secondary-button" onClick={() => setActiveView("AI use cases")} type="button">
                  View AI use cases <span>↗</span>
                </button>
              )}
            </div>
          </div>

          {activeView === "Overview" ? (
            <>
              <div className="notice-banner">
                <span className="notice-icon">i</span>
                <div><strong>Portfolio simulation</strong><span> CapeConnect is fictional. All assessments, records and metrics shown here are illustrative and are not a real compliance determination.</span></div>
              </div>
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-label">REGISTERED AI USE CASES</div><div className="stat-value">{useCases.length.toString().padStart(2, "0")}<span className="stat-trend">+1 this month</span></div><div className="stat-foot">Across business functions</div></div>
                <div className="stat-card"><div className="stat-label">RISKS FOR REVIEW</div><div className="stat-value">04<span className="stat-tag tag-red">2 high</span></div><div className="stat-foot">Illustrative risk register items</div></div>
                <div className="stat-card"><div className="stat-label">EVIDENCE ITEMS</div><div className="stat-value">04<span className="stat-tag tag-amber">3 outstanding</span></div><div className="stat-foot">Requests and supporting records</div></div>
                <div className="stat-card"><div className="stat-label">OPEN ACTIONS</div><div className="stat-value">03<span className="stat-tag tag-amber">Requires follow-up</span></div><div className="stat-foot">Findings and remediation</div></div>
              </div>

              <div className="dashboard-grid">
                <section className="panel-card usecase-panel">
                  <div className="panel-heading">
                    <div><h2>AI use-case register</h2><p>Business applications currently under review</p></div>
                    <button className="text-button" onClick={() => setActiveView("AI use cases")} type="button">View register <span>↗</span></button>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>USE CASE</th><th>BUSINESS OWNER</th><th>STATUS</th><th>RISK</th></tr></thead>
                      <tbody>
                        {useCases.slice(0, 4).map((item) => (
                          <tr key={item.id}>
                            <td><strong>{item.name}</strong><small>{item.id} · {item.function}</small></td>
                            <td>{item.owner}</td>
                            <td><StatusPill>{item.status}</StatusPill></td>
                            <td><StatusPill>{item.risk}</StatusPill></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="panel-card framework-panel">
                  <div className="panel-heading">
                    <div><h2>Framework references</h2><p>Assessment reference points</p></div>
                    <span className="framework-count">04</span>
                  </div>
                  <div className="framework-list">
                    <div className="framework-item"><span className="framework-code">42001</span><div><strong>ISO/IEC 42001</strong><small>AI management systems</small></div><span className="framework-arrow">↗</span></div>
                    <div className="framework-item"><span className="framework-code">AI RMF</span><div><strong>NIST AI RMF</strong><small>AI risk management</small></div><span className="framework-arrow">↗</span></div>
                    <div className="framework-item"><span className="framework-code">27001</span><div><strong>ISO/IEC 27001</strong><small>Information security</small></div><span className="framework-arrow">↗</span></div>
                    <div className="framework-item"><span className="framework-code">POPIA</span><div><strong>South African POPIA</strong><small>Personal information protection</small></div><span className="framework-arrow">↗</span></div>
                  </div>
                  <button className="text-button framework-link" onClick={() => setActiveView("Controls & frameworks")} type="button">Explore controls <span>↗</span></button>
                </section>

                <section className="panel-card risk-panel">
                  <div className="panel-heading">
                    <div><h2>Priority risk items</h2><p>Illustrative items requiring attention</p></div>
                    <button className="text-button" onClick={() => setActiveView("Risk register")} type="button">Risk register <span>↗</span></button>
                  </div>
                  {risks.slice(0, 3).map((risk) => (
                    <div className="risk-row" key={risk.id}>
                      <div className="risk-marker">{risk.level === "High" ? "!" : "i"}</div>
                      <div className="risk-copy"><strong>{risk.risk}</strong><small>{risk.id} · {risk.domain}</small></div>
                      <StatusPill>{risk.level}</StatusPill>
                    </div>
                  ))}
                </section>

                <section className="panel-card activity-panel">
                  <div className="panel-heading"><div><h2>Governance priorities</h2><p>Foundational work for responsible AI adoption</p></div></div>
                  <div className="priority-list">
                    <div><span className="priority-number">01</span><p><strong>Set clear rules for AI use</strong><small>Define permitted tools, data restrictions and approval steps.</small></p></div>
                    <div><span className="priority-number">02</span><p><strong>Assign accountable owners</strong><small>Give each AI use case a business and control owner.</small></p></div>
                    <div><span className="priority-number">03</span><p><strong>Keep a human in the loop</strong><small>Review important AI outputs before business use.</small></p></div>
                  </div>
                </section>
              </div>
            </>
          ) : null}

          {activeView === "AI use cases" ? (
            <section className="panel-card full-panel">
              <div className="panel-heading register-heading">
                <div><h2>AI use cases</h2><p>Record the purpose, owner, information involved and review status for each use case.</p></div>
                <div className="search-wrap"><span>⌕</span><input aria-label="Search use cases" placeholder="Search use cases..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>USE CASE</th><th>FUNCTION</th><th>OWNER</th><th>INFORMATION</th><th>STATUS</th><th>RISK</th></tr></thead>
                  <tbody>
                    {filteredUseCases.map((item) => (
                      <tr key={item.id}><td className="id-cell">{item.id}</td><td><strong>{item.name}</strong></td><td>{item.function}</td><td>{item.owner}</td><td>{item.data}</td><td><StatusPill>{item.status}</StatusPill></td><td><StatusPill>{item.risk}</StatusPill></td></tr>
                    ))}
                    {filteredUseCases.length === 0 ? <tr><td colSpan={7} className="empty-state">No use cases match your search.</td></tr> : null}
                  </tbody>
                </table>
              </div>
              <div className="panel-footnote">{storageStatus} · Records stay on this browser and are not shared across devices or users.</div>
            </section>
          ) : null}

          {activeView === "Risk register" ? (
            <section className="panel-card full-panel">
              <div className="panel-heading"><div><h2>AI & information security risk register</h2><p>Risk statements, accountable owners and current treatment status.</p></div><span className="view-label">ILLUSTRATIVE RECORDS</span></div>
              <div className="table-wrap"><table><thead><tr><th>RISK ID</th><th>RISK DESCRIPTION</th><th>DOMAIN</th><th>OWNER</th><th>LEVEL</th><th>STATUS</th></tr></thead><tbody>
                {risks.map((risk) => <tr key={risk.id}><td className="id-cell">{risk.id}</td><td><strong>{risk.risk}</strong></td><td>{risk.domain}</td><td>{risk.owner}</td><td><StatusPill>{risk.level}</StatusPill></td><td><StatusPill>{risk.status}</StatusPill></td></tr>)}
              </tbody></table></div>
            </section>
          ) : null}

          {activeView === "Controls & frameworks" ? (
            <div className="control-grid">
              {controls.map((control) => <section className="panel-card control-card" key={control.code}><div className="control-top"><span className="control-code">{control.code}</span><span className="control-symbol">✓</span></div><h2>{control.name}</h2><div className="control-framework">{control.framework}</div><p>{control.purpose}</p><span className="control-note">Proposed control · Requires owner validation</span></section>)}
            </div>
          ) : null}

          {activeView === "Evidence register" ? (
            <section className="panel-card full-panel">
              <div className="panel-heading"><div><h2>Evidence request tracker</h2><p>Track the evidence needed to assess whether controls are designed and operating as intended.</p></div><span className="view-label">SIMULATED EVIDENCE</span></div>
              <div className="table-wrap"><table><thead><tr><th>REF</th><th>EVIDENCE ITEM</th><th>EXPECTED SOURCE</th><th>STATUS</th><th>LAST UPDATED</th></tr></thead><tbody>
                {evidence.map((item) => <tr key={item.id}><td className="id-cell">{item.id}</td><td><strong>{item.item}</strong></td><td>{item.source}</td><td><StatusPill>{item.status}</StatusPill></td><td>{item.date}</td></tr>)}
              </tbody></table></div>
            </section>
          ) : null}

          {activeView === "Findings & actions" ? (
            <section className="panel-card full-panel">
              <div className="panel-heading"><div><h2>Findings & remediation actions</h2><p>Illustrative control gaps and the actions proposed to address them.</p></div><span className="view-label">HUMAN REVIEW REQUIRED</span></div>
              <div className="table-wrap"><table><thead><tr><th>REF</th><th>FINDING</th><th>SEVERITY</th><th>ACTION OWNER</th><th>TARGET DATE</th><th>STATUS</th></tr></thead><tbody>
                {findings.map((item) => <tr key={item.id}><td className="id-cell">{item.id}</td><td><strong>{item.title}</strong></td><td><StatusPill>{item.severity}</StatusPill></td><td>{item.owner}</td><td>{item.due}</td><td><StatusPill>{item.status}</StatusPill></td></tr>)}
              </tbody></table></div>
              <div className="human-review-callout"><strong>Decision boundary</strong><span>Suggested findings and actions must be assessed by an authorised human reviewer. The application does not make legal, regulatory or compliance determinations.</span></div>
            </section>
          ) : null}

          {activeView === "Policies & standards" ? (
            <div className="policy-grid">
              {policies.map((policy, index) => <section className="panel-card policy-card" key={policy.title}><div className="policy-icon">{["§", "⌑", "⇄", "✓"][index]}</div><div className="policy-status"><StatusPill>{policy.status}</StatusPill></div><h2>{policy.title}</h2><p>{policy.description}</p><span className="policy-footer">Policy workspace · {String(index + 1).padStart(2, "0")}</span></section>)}
            </div>
          ) : null}

          {showForm ? (
            <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
              <section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-usecase-title">
                <div className="modal-header"><div><div className="eyebrow">AI GOVERNANCE INTAKE</div><h2 id="new-usecase-title">Register an AI use case</h2><p>Capture the initial details before risk and control assessment.</p></div><button className="close-button" onClick={() => setShowForm(false)} type="button" aria-label="Close">×</button></div>
                <form onSubmit={addUseCase}>
                  <label>Use-case name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. AI-assisted document review" /></label>
                  <label>Business function<input required value={form.function} onChange={(event) => setForm({ ...form, function: event.target.value })} placeholder="e.g. Finance" /></label>
                  <label>Accountable business owner<input required value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value })} placeholder="Role or team name" /></label>
                  <label>Information involved<select value={form.data} onChange={(event) => setForm({ ...form, data: event.target.value })}><option>Internal business information</option><option>Customer personal information</option><option>Employee personal information</option><option>Confidential business information</option><option>Public information only</option></select></label>
                  <div className="modal-note">Registration does not constitute approval. A risk assessment, control review and authorised decision are still required.</div>
                  <div className="modal-actions"><button className="secondary-button" onClick={() => setShowForm(false)} type="button">Cancel</button><button className="primary-button" type="submit">Save use case</button></div>
                </form>
              </section>
            </div>
          ) : null}
        </div>
        <footer className="footer">AI Assurance Hub <span>·</span> CapeConnect simulation <span>·</span> Portfolio prototype v0.1</footer>
      </section>
    </main>
  );
}