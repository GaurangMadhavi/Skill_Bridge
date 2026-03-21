import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Animated circular progress ring for readiness score.
 * @param {Object} props
 * @param {number} props.score - 0–100
 */
export default function GapSummary({ score, gapCount }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    // Animate the score number
    const duration = 1500;
    const start = performance.now();
    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setAnimatedScore(Math.round(score * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score]);

  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const getScoreColor = (s) => {
    if (s >= 70) return '#15803D'; // sage green
    if (s >= 40) return '#D97706'; // amber
    return '#EA580C'; // terracotta
  };

  const getScoreLabel = (s) => {
    if (s >= 70) return 'Strong foundation';
    if (s >= 40) return 'Building momentum';
    return 'Growing potential';
  };

  const color = getScoreColor(animatedScore);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center text-center"
    >
      {/* SVG Ring */}
      <div className="relative w-48 h-48 mb-4" ref={ref}>
        <svg width="192" height="192" viewBox="0 0 192 192" className="transform -rotate-90">
          {/* Background ring */}
          <circle
            cx="96"
            cy="96"
            r="80"
            stroke="#FFD9B5"
            strokeWidth="10"
            fill="none"
            opacity="0.3"
          />
          {/* Progress ring */}
          <circle
            cx="96"
            cy="96"
            r="80"
            stroke={color}
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.1s ease-out, stroke 0.3s ease' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold"
            style={{ color, fontFamily: 'var(--font-display)' }}
          >
            {animatedScore}%
          </span>
          <span className="text-xs text-text-hint mt-1">readiness</span>
        </div>
      </div>

      <h2
        className="text-xl font-semibold text-text-base mb-1"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {getScoreLabel(score)}
      </h2>
      <p className="text-sm text-text-muted">
        {gapCount} skill {gapCount === 1 ? 'gap' : 'gaps'} identified — let's close them together.
      </p>
    </motion.div>
  );
}
