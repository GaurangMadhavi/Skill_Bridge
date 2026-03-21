import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import TrackSelector from '../components/tracks/TrackSelector';
import RoadmapDisplay from '../components/roadmap/RoadmapDisplay';

export default function TrackSelectorPage() {
  const navigate = useNavigate();
  const { allTracks, readinessScore, skillsResume, skillsJd, setSelectedTrack, setPathwayData } = useSkillBridgeStore();
  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateRoadmap = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/generate-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_skills: skillsResume,
          role_skills: skillsJd
        })
      });

      const data = await res.json();
      setRoadmapData(data);
      console.log(data);
    } catch (error) {
      console.error("Error generating roadmap:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSelect = async (trackKey) => {
    await generateRoadmap();
    setSelectedTrack(trackKey);
    setPathwayData({ modules: allTracks[trackKey] });
    navigate('/pathway');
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
        <button
          onClick={generateRoadmap}
          disabled={loading}
          className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/80 disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate AI Roadmap'}
        </button>
      </div>

      {allTracks ? (
        <TrackSelector onSelect={handleTrackSelect} />
      ) : (
        <div className="text-center py-16">
          <p className="text-text-hint text-lg">No track data yet.</p>
          <p className="text-text-hint text-sm mt-2">
            Complete the gap analysis first to generate learning tracks.
          </p>
        </div>
      )}

      {roadmapData && <RoadmapDisplay roadmapData={roadmapData} />}
    </motion.div>
  );
}
