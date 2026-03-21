import { motion } from 'framer-motion';

export default function RoadmapDisplay({ roadmapData }) {
  if (!roadmapData) return null;

  const { missing_skills, roadmap } = roadmapData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-primary/30"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <h2 className="text-2xl font-semibold text-text-base mb-6" style={{ fontFamily: 'var(--font-display)' }}>
        AI-Generated Learning Roadmap
      </h2>

      {missing_skills && missing_skills.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-text-base mb-2">Skills to Develop:</h3>
          <div className="flex flex-wrap gap-2">
            {missing_skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-medium text-text-base mb-3">Recommended Roadmap:</h3>
        <div className="bg-gray-50 p-4 rounded-lg border">
          <pre className="text-sm text-text-muted whitespace-pre-wrap leading-relaxed">
            {roadmap}
          </pre>
        </div>
      </div>
    </motion.div>
  );
}