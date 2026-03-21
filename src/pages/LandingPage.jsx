import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const STEPS = [
  {
    number: 1,
    title: 'Upload resume + JD',
    description: 'Drop in your resume and the target job description — we read both.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="8" y="6" width="32" height="36" rx="4" stroke="#EA580C" strokeWidth="2.5" fill="#FFF2E6" />
        <path d="M16 18h16M16 24h12M16 30h8" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
        <circle cx="36" cy="36" r="8" fill="#EA580C" />
        <path d="M36 32v8M32 36h8" stroke="#FFF8F0" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: 2,
    title: 'AI finds your skill gap',
    description: 'We compare what you know to what the role demands — clearly and honestly.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="18" stroke="#D97706" strokeWidth="2.5" fill="#FFF2E6" />
        <path d="M16 24h16" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 16v16" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="18" cy="18" r="3" fill="#15803D" opacity="0.6" />
        <circle cx="30" cy="30" r="3" fill="#EA580C" opacity="0.6" />
      </svg>
    ),
  },
  {
    number: 3,
    title: 'Get your personalized roadmap',
    description: 'A sequenced learning pathway designed just for you — with reasoning for every step.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M12 8v32" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
        <rect x="18" y="6" width="22" height="10" rx="3" stroke="#15803D" strokeWidth="2" fill="#DCFCE7" />
        <rect x="18" y="20" width="22" height="10" rx="3" stroke="#D97706" strokeWidth="2" fill="#FFF2E6" />
        <rect x="18" y="34" width="22" height="10" rx="3" stroke="#EA580C" strokeWidth="2" fill="#FFF2E6" />
        <circle cx="12" cy="11" r="3" fill="#15803D" />
        <circle cx="12" cy="25" r="3" fill="#D97706" />
        <circle cx="12" cy="39" r="3" fill="#EA580C" />
      </svg>
    ),
  },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' },
  }),
};

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Decorative blob */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none" aria-hidden="true">
        <svg viewBox="0 0 600 600" className="w-full h-full opacity-[0.06]">
          <path
            d="M300,50 C450,50 550,150 550,300 C550,450 450,550 300,550 C150,550 50,450 50,300 C50,150 150,50 300,50 Z"
            fill="#EA580C"
          />
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] pointer-events-none" aria-hidden="true">
        <svg viewBox="0 0 400 400" className="w-full h-full opacity-[0.04]">
          <ellipse cx="200" cy="200" rx="180" ry="160" fill="#D97706" />
        </svg>
      </div>

      {/* Hero Section */}
      <section className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-32 md:pb-24 text-center">
        <motion.h1
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-4xl sm:text-5xl md:text-6xl font-semibold text-text-base leading-tight mb-6"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Your path from where you are
          <br />
          <span className="text-primary">to where you need to be.</span>
        </motion.h1>

        <motion.p
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          custom={1}
          className="text-lg sm:text-xl text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Upload your resume and the job description. SkillBridge maps exactly
          what to learn — and in what order.
        </motion.p>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          custom={2}
        >
          <Link
            to="/upload"
            id="cta-get-started"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-xl text-lg font-medium no-underline shadow-lg hover:bg-primary-dark transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
          >
            Get my learning path
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </motion.div>
      </section>

      {/* 3-Step Explainer */}
      <section className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 md:pb-32">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.number}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={fadeInUp}
              custom={i}
              className="relative bg-white/70 backdrop-blur-sm rounded-2xl p-8 text-center border border-border/50 hover:border-primary/30 transition-colors duration-300"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              {/* Step number badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-primary text-white text-xs font-semibold flex items-center justify-center">
                {step.number}
              </div>

              <div className="flex justify-center mb-4 mt-2">
                {step.icon}
              </div>

              <h3
                className="text-lg font-semibold text-text-base mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {step.title}
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Social proof / trust strip */}
      <section className="relative border-t border-border/50 bg-surface/30 py-12">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-sm text-text-hint italic" style={{ fontFamily: 'var(--font-display)' }}>
            "Every expert was once a beginner. SkillBridge just makes the path clearer."
          </p>
        </div>
      </section>
    </div>
  );
}
