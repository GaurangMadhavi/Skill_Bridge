export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/50 py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#FFF8F0" />
                <path d="M2 17l10 5 10-5" stroke="#FFF8F0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 12l10 5 10-5" stroke="#FFF8F0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span
              className="text-sm font-medium text-text-muted"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SkillBridge
            </span>
          </div>
          <p className="text-xs text-text-hint">
            AI-powered adaptive onboarding — closing skill gaps, one pathway at a time.
          </p>
          <p className="text-xs text-text-hint">
            © {new Date().getFullYear()} SkillBridge. Built with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
