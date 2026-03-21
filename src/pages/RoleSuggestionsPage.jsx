import { useEffect } from 'react';
import { motion } from 'framer-motion';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import RoleGrid from '../components/suggestions/RoleGrid';
import { suggestRoles, FEATURES } from '../api/skillbridge';

export default function RoleSuggestionsPage() {
  const {
    skillsResume,
    suggestedRoles,
    currentRoleScore,
    setSuggestedRoles,
    setLoading,
  } = useSkillBridgeStore();

  useEffect(() => {
    if (suggestedRoles.length === 0 && FEATURES.ROLE_SUGGESTIONS) {
      (async () => {
        setLoading(true, 'Finding roles that match your skills...');
        try {
          const result = await suggestRoles(skillsResume, 'Data Engineer');
          setSuggestedRoles(result.suggestions, result.current_role_score);
        } catch (err) {
          console.error('Role suggestion failed:', err);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      {/* Page Header */}
      <div className="text-center mb-10">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-text-base mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Explore Your Options
        </h1>
        <p className="text-text-muted max-w-lg mx-auto">
          Based on your current skills, here are roles where you'd be a strong
          fit — some might surprise you. Each shows exactly what you'd need to
          learn.
        </p>
        {currentRoleScore !== null && (
          <p className="text-sm text-text-hint mt-2">
            Your original target role match: <span className="font-semibold text-primary">{Math.round(currentRoleScore * 100)}%</span>
          </p>
        )}
      </div>

      {/* Role Grid */}
      {suggestedRoles.length > 0 ? (
        <RoleGrid roles={suggestedRoles} originalRoleId="data_engineer" />
      ) : (
        <div className="text-center py-16">
          <div className="animate-spin mx-auto mb-4 w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
          <p className="text-text-hint">Analyzing role matches...</p>
        </div>
      )}
    </motion.div>
  );
}
