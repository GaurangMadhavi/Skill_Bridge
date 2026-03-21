import { motion } from 'framer-motion';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import TrackSelector from '../components/tracks/TrackSelector';

export default function TrackSelectorPage() {
  const { allTracks, readinessScore } = useSkillBridgeStore();
    const generateRoadmap = async () => {
    const res = await fetch("http://localhost:5000/generate-roadmap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        user_skills: ["Python", "React"],
        role_skills: ["Python", "Machine Learning", "Deep Learning", "Statistics"]
      })
    });

    const data = await res.json();
    console.log(data);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="text-center mb-10">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-text-base mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Choose Your Pace
        </h1>
        <p className="text-text-muted max-w-lg mx-auto">
          Same destination, different journeys. Pick the learning pace that fits
          your life — we'll build the roadmap to match.
        </p>
        {readinessScore !== null && (
          <p className="text-sm text-text-hint mt-2">
            Current readiness: <span className="font-semibold text-primary">{readinessScore}%</span> → <span className="font-semibold text-success">100%</span>
          </p>
        )}
      </div>

      {allTracks ? (
        <TrackSelector />
      ) : (
        <div className="text-center py-16">
          <p className="text-text-hint text-lg">No track data yet.</p>
          <p className="text-text-hint text-sm mt-2">
            Complete the gap analysis first to generate learning tracks.
          </p>
        </div>
      )}
    </motion.div>
  );
}
