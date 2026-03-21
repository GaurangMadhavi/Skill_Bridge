import { useState, useMemo } from 'react';
import RoleCard from './RoleCard';

const SORT_OPTIONS = [
  { value: 'match', label: 'Best Match' },
  { value: 'effort', label: 'Least Effort' },
  { value: 'alpha', label: 'A – Z' },
];

const EFFORT_ORDER = { low: 0, medium: 1, high: 2 };

/**
 * @param {Object} props
 * @param {import('../../api/skillbridge').RoleSuggestion[]} props.roles
 * @param {string} [props.originalRoleId]
 */
export default function RoleGrid({ roles, originalRoleId }) {
  const [sortBy, setSortBy] = useState('match');
  const [domainFilter, setDomainFilter] = useState('all');

  const allDomains = useMemo(
    () => ['all', ...new Set(roles.map((r) => r.domain))],
    [roles]
  );

  const sorted = useMemo(() => {
    let filtered = domainFilter === 'all'
      ? [...roles]
      : roles.filter((r) => r.domain === domainFilter);

    // Always keep original role first
    const originalIdx = filtered.findIndex((r) => r.role_id === originalRoleId);
    let original = null;
    if (originalIdx >= 0) {
      original = filtered.splice(originalIdx, 1)[0];
    }

    filtered.sort((a, b) => {
      if (sortBy === 'match') return b.match_score - a.match_score;
      if (sortBy === 'effort') return EFFORT_ORDER[a.upskilling_effort] - EFFORT_ORDER[b.upskilling_effort];
      return a.title.localeCompare(b.title);
    });

    if (original) filtered.unshift(original);
    return filtered;
  }, [roles, sortBy, domainFilter, originalRoleId]);

  return (
    <div>
      {/* Controls bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        {/* Domain filter pills */}
        <div className="flex flex-wrap gap-2">
          {allDomains.map((d) => (
            <button
              key={d}
              onClick={() => setDomainFilter(d)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                domainFilter === d
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white/70 text-text-muted border-border/50 hover:border-primary/30'
              }`}
            >
              {d === 'all' ? 'All Domains' : d}
            </button>
          ))}
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-2">
          <label htmlFor="role-sort" className="text-xs text-text-hint">Sort by</label>
          <select
            id="role-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-border/50 bg-white/70 text-xs text-text-base cursor-pointer focus:ring-2 focus:ring-primary/30 focus:border-primary"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sorted.map((role) => (
          <RoleCard
            key={role.role_id}
            role={role}
            isOriginal={role.role_id === originalRoleId}
          />
        ))}
      </div>

      {sorted.length === 0 && (
        <div className="text-center py-12">
          <p className="text-text-hint">No roles match this filter.</p>
        </div>
      )}
    </div>
  );
}
