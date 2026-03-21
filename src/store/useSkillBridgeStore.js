import { create } from 'zustand';

/**
 * Global state store for SkillBridge.
 * Holds user session, uploaded files, parsed data, gap analysis, pathway, and v2 features.
 */
const useSkillBridgeStore = create((set, get) => ({
  // ─── Upload State ───
  resumeFile: null,
  resumeText: '',
  jdFile: null,
  jdText: '',

  setResumeFile: (file) => set({ resumeFile: file }),
  setResumeText: (text) => set({ resumeText: text }),
  setJdFile: (file) => set({ jdFile: file }),
  setJdText: (text) => set({ jdText: text }),
  clearResume: () => set({ resumeFile: null, resumeText: '' }),
  clearJd: () => set({ jdFile: null, jdText: '' }),

  // ─── Parsed Skills ───
  skillsResume: [],
  skillsJd: [],
  rawResume: '',
  rawJd: '',

  setParsedData: ({ skills_resume, skills_jd, raw_resume, raw_jd }) =>
    set({
      skillsResume: skills_resume,
      skillsJd: skills_jd,
      rawResume: raw_resume,
      rawJd: raw_jd,
    }),

  // ─── Gap Analysis ───
  gaps: [],
  readinessScore: null,

  setGapData: ({ gaps, readiness_score }) =>
    set({ gaps, readinessScore: readiness_score }),

  // ─── Pathway (v1) ───
  modules: [],

  setPathwayData: ({ modules }) => set({ modules }),

  // ─── Role Suggestions (v2) ───
  suggestedRoles: [],
  currentRoleScore: null,

  setSuggestedRoles: (roles, score) =>
    set({ suggestedRoles: roles, currentRoleScore: score }),

  // ─── Tracks (v2) ───
  allTracks: null,
  selectedTrack: 'medium',
  aiRoadmap: null,

  setAllTracks: (tracks) => set({ allTracks: tracks }),
  setSelectedTrack: (track) => set({ selectedTrack: track }),
  setAiRoadmap: (roadmap) => set({ aiRoadmap: roadmap }),

  /** Get modules for the currently selected track */
  getActiveModules: () => {
    const { allTracks, selectedTrack, modules } = get();
    if (!allTracks) return modules; // fallback to v1 modules
    return allTracks[selectedTrack] || modules;
  },

  /** Get timeline for the currently selected track */
  getActiveTimeline: () => {
    const { allTracks, selectedTrack } = get();
    if (!allTracks) return null;
    return allTracks[`${selectedTrack}_timeline`] || null;
  },

  // ─── Progress Tracking (v2) ───
  progressSummary: null,
  moduleStatuses: {},

  setProgressSummary: (summary) => set({ progressSummary: summary }),

  updateModuleStatus: (moduleId, status, selfRating = null, notes = null) =>
    set((state) => ({
      moduleStatuses: {
        ...state.moduleStatuses,
        [moduleId]: {
          module_id: moduleId,
          status,
          self_rating: selfRating,
          notes,
          started_at: status === 'in_progress' ? new Date().toISOString() : (state.moduleStatuses[moduleId]?.started_at || null),
          completed_at: status === 'completed' ? new Date().toISOString() : null,
        },
      },
    })),

  getModuleStatus: (moduleId) => {
    const { moduleStatuses } = get();
    return moduleStatuses[moduleId]?.status || 'not_started';
  },

  // ─── Loading State ───
  isLoading: false,
  loadingStep: '',

  setLoading: (isLoading, loadingStep = '') =>
    set({ isLoading, loadingStep }),

  // ─── Reset ───
  resetAll: () =>
    set({
      resumeFile: null,
      resumeText: '',
      jdFile: null,
      jdText: '',
      skillsResume: [],
      skillsJd: [],
      rawResume: '',
      rawJd: '',
      gaps: [],
      readinessScore: null,
      modules: [],
      suggestedRoles: [],
      currentRoleScore: null,
      allTracks: null,
      selectedTrack: 'medium',
      progressSummary: null,
      moduleStatuses: {},
      isLoading: false,
      loadingStep: '',
    }),
}));

export default useSkillBridgeStore;
