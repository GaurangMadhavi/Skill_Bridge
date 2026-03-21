import ModuleCard from './ModuleCard';

/**
 * Vertical timeline roadmap of learning modules.
 * @param {Object} props
 * @param {import('../../api/skillbridge').PathwayModule[]} props.modules
 */
export default function PathwayTimeline({ modules }) {
  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div
        className="absolute left-[7px] md:left-[23px] top-0 bottom-0 w-0.5 bg-border/60"
        aria-hidden="true"
      />

      {/* Module cards */}
      {modules.map((mod, i) => (
        <ModuleCard key={mod.id} module={mod} index={i} />
      ))}
    </div>
  );
}
