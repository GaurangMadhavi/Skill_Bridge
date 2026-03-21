import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const LEVEL_MAP = { Beginner: 1, Intermediate: 2, Advanced: 3 };

/**
 * Recharts radar chart overlaying resume skills vs JD requirements.
 * @param {Object} props
 * @param {import('../../api/skillbridge').ParsedSkill[]} props.skillsResume
 * @param {import('../../api/skillbridge').ParsedSkill[]} props.skillsJd
 */
export default function SkillRadar({ skillsResume, skillsJd }) {
  // Combine all unique skill names
  const allSkills = new Set([
    ...skillsResume.map((s) => s.name),
    ...skillsJd.map((s) => s.name),
  ]);

  const data = Array.from(allSkills).map((skillName) => {
    const resume = skillsResume.find((s) => s.name === skillName);
    const jd = skillsJd.find((s) => s.name === skillName);
    return {
      skill: skillName,
      resume: resume ? LEVEL_MAP[resume.level] : 0,
      required: jd ? LEVEL_MAP[jd.level] : 0,
    };
  });

  return (
    <div className="w-full bg-white/70 rounded-2xl p-6 border border-border/50" style={{ boxShadow: 'var(--shadow-card)' }}>
      <h3
        className="text-lg font-semibold text-text-base mb-4 text-center"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Skills Overlap
      </h3>
      <ResponsiveContainer width="100%" height={360}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#FFD9B5" strokeOpacity={0.5} />
          <PolarAngleAxis
            dataKey="skill"
            tick={{
              fontSize: 11,
              fill: '#78716C',
              fontFamily: 'DM Sans, sans-serif',
            }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 3]}
            tickCount={4}
            tick={{ fontSize: 10, fill: '#A8A29E' }}
            tickFormatter={(v) =>
              ['', 'Beg', 'Int', 'Adv'][v] || ''
            }
          />
          <Radar
            name="Role Requires"
            dataKey="required"
            stroke="#EA580C"
            fill="#EA580C"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Radar
            name="You Have"
            dataKey="resume"
            stroke="#15803D"
            fill="#15803D"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Legend
            wrapperStyle={{
              fontSize: '12px',
              fontFamily: 'DM Sans, sans-serif',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
