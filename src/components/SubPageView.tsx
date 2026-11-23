import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowUpRight, Check, CheckCircle2 } from 'lucide-react';
import {
  CAREER_ROLES,
  CareerRole,
  SERVICE_PAGES,
  SubPageId,
} from '../data/pagesData';

interface SubPageViewProps {
  pageId: SubPageId;
  onBackHome: () => void;
  onStartProject: (prefillTrack: string) => void;
}

export function SubPageView({ pageId, onBackHome, onStartProject }: SubPageViewProps) {
  const [deptFilter, setDeptFilter] = useState<'All' | CareerRole['department']>('All');
  const [selectedRole, setSelectedRole] = useState<CareerRole | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);
  const [appliedRoleTitle, setAppliedRoleTitle] = useState<string | null>(null);

  if (pageId !== 'careers') {
    const page = SERVICE_PAGES[pageId];
    return (
      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pt-10 pb-16 pointer-events-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-mono text-white/75 hover:text-white transition-colors duration-150 mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to RLV Nexus Home</span>
        </button>

        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
            {page.kicker}
          </p>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-white">
            {page.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 max-w-[56ch]">
            {page.subtitle}
          </p>
        </div>

        {/* Metrics Strip */}
        <div className="mt-10 rounded-2xl bg-[#131126]/90 border border-white/15 px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {page.highlights.map((item) => (
            <div key={item.label}>
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-white">
                {item.value}
              </div>
              <div className="mt-1 text-xs text-white/65">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Service Packages */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {page.offerings.map((item) => (
            <div
              key={item.index}
              className="p-6 rounded-2xl bg-[#131126]/90 border border-white/15 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-white/60">
                  <span className="text-[#9C9EF2] font-semibold">{item.index}.</span>
                  <span>{item.turnaround}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-white">{item.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  {item.description}
                </p>

                <ul className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs text-white/85">
                  {item.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#9C9EF2] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onStartProject(`${page.title} — ${item.title}`)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150"
              >
                <span>Request This Track</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        {/* Workflow Callout */}
        <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#131126]/90 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-wider text-white/55">
              How Collaboration Works
            </div>
            <p className="mt-2 text-sm sm:text-base text-white/85 leading-relaxed">
              {page.processNote}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartProject(page.title)}
            className="px-6 py-3 text-xs sm:text-sm font-semibold text-[#131126] bg-white hover:bg-white/90 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Start Project Brief
          </button>
        </div>
      </main>
    );
  }

  // CAREERS & NEW VACANCIES PAGE
  const visibleRoles =
    deptFilter === 'All'
      ? CAREER_ROLES
      : CAREER_ROLES.filter((r) => r.department === deptFilter);

  const handleApplySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRole) return;
    if (!applicantName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantEmail.trim())) {
      setApplyError('Please enter your name and a valid email address.');
      return;
    }
    if (!portfolioUrl.trim()) {
      setApplyError('Please share a portfolio, GitHub, or reel link.');
      return;
    }
    setApplyError(null);
    setAppliedRoleTitle(selectedRole.title);
  };

  return (
    <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pt-10 pb-16 pointer-events-auto">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-mono text-white/75 hover:text-white transition-colors duration-150 mb-8"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to RLV Nexus Home</span>
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
            RLV NEXUS CAREERS · {CAREER_ROLES.length} OPEN VACANCIES
          </p>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-white">
            Build apps, 3D sites &amp; creator media with us.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/80">
            We are a remote-first product, engineering, and media team hiring makers who care deeply
            about craft. No bloated meetings—just high-trust creative shipping.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter open roles by department"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#131126]/90 border border-white/15 self-start md:self-auto"
        >
          {(['All', 'Engineering', 'Media & Creative', 'Growth'] as const).map((dept) => {
            const active = deptFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDeptFilter(dept)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap ${
                  active ? 'bg-white text-[#131126]' : 'text-white/70 hover:text-white'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Open Roles List */}
        <div className="lg:col-span-7 space-y-4">
          {visibleRoles.map((role) => {
            const isSelected = selectedRole?.id === role.id;
            return (
              <div
                key={role.id}
                className={`p-6 rounded-2xl border transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#1B1836]/95 border-[#9C9EF2]'
                    : 'bg-[#131126]/90 border-white/15 hover:border-white/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-white/60">
                  <span>
                    {role.department} · {role.type} · {role.location}
                  </span>
                  <span className="text-[#9C9EF2] tabular-nums">{role.compensation}</span>
                </div>

                <h2 className="mt-2 text-xl font-bold text-white">{role.title}</h2>
                <p className="mt-2 text-sm text-white/80 leading-relaxed">{role.summary}</p>

                <ul className="mt-4 space-y-1.5 text-xs text-white/75">
                  {role.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#9C9EF2] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 pt-4 border-t border-white/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole(role);
                      setAppliedRoleTitle(null);
                      setApplyError(null);
                    }}
                    className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors duration-150 ${
                      isSelected
                        ? 'bg-white text-[#131126]'
                        : 'bg-white/10 text-white hover:bg-white hover:text-[#131126]'
                    }`}
                  >
                    {isSelected ? 'Applying Below' : 'Apply for Role'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Role Application Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="p-6 sm:p-7 rounded-2xl bg-[#131126]/92 border border-white/15 shadow-2xl">
            {appliedRoleTitle ? (
              <div className="py-3" role="status" aria-live="polite">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#84D2C5] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-lg font-bold text-white">Application sent</h3>
                    <p className="mt-2 text-sm text-white/80 leading-relaxed">
                      Thanks, <span className="font-semibold text-white">{applicantName}</span>. Your
                      application for{' '}
                      <span className="text-white font-medium">{appliedRoleTitle}</span> has been
                      logged for review at{' '}
                      <span className="font-mono text-xs text-white">rlvnexus.india@gmail.com</span>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedRoleTitle(null);
                    setApplicantName('');
                    setApplicantEmail('');
                    setPortfolioUrl('');
                    setCoverNote('');
                  }}
                  className="mt-5 px-4 py-2 text-xs font-medium text-white border border-white/20 hover:bg-white/10 rounded-lg"
                >
                  Apply for Another Vacancy
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} noValidate className="space-y-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-white/55">
                    Job Application
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    {selectedRole ? selectedRole.title : 'Select a vacancy to apply'}
                  </h3>
                </div>

                {!selectedRole && (
                  <p className="text-xs text-white/65 leading-relaxed">
                    Click “Apply for Role” on any open position on the left, or select a role below
                    to submit your portfolio directly.
                  </p>
                )}

                <div>
                  <label htmlFor="career-role" className="block text-xs font-medium text-white/75 mb-1">
                    Position
                  </label>
                  <select
                    id="career-role"
                    value={selectedRole?.id ?? ''}
                    onChange={(e) => {
                      const found = CAREER_ROLES.find((r) => r.id === e.target.value) ?? null;
                      setSelectedRole(found);
                    }}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-[#1C1936] border border-white/15 text-white"
                  >
                    <option value="">Choose an open vacancy...</option>
                    {CAREER_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="career-name" className="block text-xs font-medium text-white/75 mb-1">
                    Full Name
                  </label>
                  <input
                    id="career-name"
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-white/40"
                  />
                </div>

                <div>
                  <label htmlFor="career-email" className="block text-xs font-medium text-white/75 mb-1">
                    Email
                  </label>
                  <input
                    id="career-email"
                    type="email"
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-white/40"
                  />
                </div>

                <div>
                  <label htmlFor="career-link" className="block text-xs font-medium text-white/75 mb-1">
                    Portfolio / GitHub / Showreel URL
                  </label>
                  <input
                    id="career-link"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-white/40"
                  />
                </div>

                <div>
                  <label htmlFor="career-note" className="block text-xs font-medium text-white/75 mb-1">
                    Why RLV Nexus? (Optional)
                  </label>
                  <textarea
                    id="career-note"
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Share a link or quick note about your best work."
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white/5 border border-white/15 text-white placeholder:text-white/40 resize-y"
                  />
                </div>

                {applyError && (
                  <p className="flex items-center gap-1.5 text-xs text-[#FCA5A5]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{applyError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!selectedRole}
                  className="w-full py-2.5 px-5 text-xs font-semibold rounded-full transition-colors duration-150 bg-white text-[#131126] hover:bg-white/90 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
