import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Feature Flags ───
export const FEATURES = {
  ROLE_SUGGESTIONS: import.meta.env.VITE_FEATURE_ROLE_SUGGESTIONS !== 'false',
  RESOURCES: import.meta.env.VITE_FEATURE_RESOURCES !== 'false',
  TRACK_SELECTOR: import.meta.env.VITE_FEATURE_TRACK_SELECTOR !== 'false',
  PROGRESS: import.meta.env.VITE_FEATURE_PROGRESS !== 'false',
};

// ─── JSDoc Type Definitions (v1) ───

/**
 * @typedef {Object} ParsedSkill
 * @property {string} name
 * @property {'Beginner'|'Intermediate'|'Advanced'} level
 */

/**
 * @typedef {Object} ParseResponse
 * @property {ParsedSkill[]} skills_resume
 * @property {ParsedSkill[]} skills_jd
 * @property {string} raw_resume
 * @property {string} raw_jd
 */

/**
 * @typedef {Object} GapItem
 * @property {string} skill
 * @property {'Beginner'|'Intermediate'|'Advanced'} current_level
 * @property {'Beginner'|'Intermediate'|'Advanced'} required_level
 * @property {'Critical'|'High'|'Medium'|'Low'} priority
 */

/**
 * @typedef {Object} GapResponse
 * @property {GapItem[]} gaps
 * @property {number} readiness_score - 0–100
 */

/**
 * @typedef {Object} PathwayModule
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {number} duration_days
 * @property {string} reasoning_trace
 * @property {string[]} prereqs
 * @property {string} domain
 * @property {'Foundational'|'Intermediate'|'Advanced'} difficulty
 * @property {boolean} [parallel] - can be learned alongside the previous module
 * @property {'simple'|'medium'|'hard'} [track]
 * @property {number} [week_start]
 * @property {number} [week_end]
 * @property {boolean} [stretch] - goes beyond JD requirements
 */

/**
 * @typedef {Object} PathwayResponse
 * @property {PathwayModule[]} modules
 */

/**
 * @typedef {Object} ChatResponse
 * @property {string} reply
 */

// ─── JSDoc Type Definitions (v2) ───

/**
 * @typedef {Object} RoleSuggestion
 * @property {string} role_id
 * @property {string} title
 * @property {string} domain
 * @property {number} match_score - 0.0 to 1.0
 * @property {string[]} matching_skills
 * @property {string[]} gap_skills
 * @property {'low'|'medium'|'high'} upskilling_effort
 * @property {string} explanation
 * @property {string} avg_salary_inr
 * @property {string} growth_trajectory
 */

/**
 * @typedef {Object} RoleSuggestionsResponse
 * @property {RoleSuggestion[]} suggestions
 * @property {number} current_role_score
 */

/**
 * @typedef {Object} Resource
 * @property {string} title
 * @property {string} source
 * @property {'video_course'|'book'|'documentation'|'interactive'|'article'|'youtube'} source_type
 * @property {boolean} is_free
 * @property {number|null} duration_hours
 * @property {string} url
 */

/**
 * @typedef {Object} ProjectIdea
 * @property {string} title
 * @property {string} description
 * @property {string[]} what_it_demonstrates
 * @property {'starter'|'intermediate'|'portfolio'} difficulty
 * @property {number} estimated_days
 * @property {string[]} tech_stack
 */

/**
 * @typedef {Object} ModuleResources
 * @property {string} module_id
 * @property {Resource[]} resources
 * @property {ProjectIdea[]} projects
 * @property {string} curator_note
 */

/**
 * @typedef {Object} TrackTimeline
 * @property {number} total_weeks
 * @property {number} total_modules
 * @property {number} parallel_modules
 * @property {string[]} domains_covered
 * @property {string} completion_date_estimate
 */

/**
 * @typedef {Object} AllTracks
 * @property {PathwayModule[]} simple
 * @property {PathwayModule[]} medium
 * @property {PathwayModule[]} hard
 * @property {TrackTimeline} simple_timeline
 * @property {TrackTimeline} medium_timeline
 * @property {TrackTimeline} hard_timeline
 */

/**
 * @typedef {Object} ModuleStatus
 * @property {string} module_id
 * @property {'not_started'|'in_progress'|'completed'} status
 * @property {string|null} [started_at]
 * @property {string|null} [completed_at]
 * @property {number|null} [self_rating] - 1–5
 * @property {string|null} [notes]
 */

/**
 * @typedef {Object} ProgressSummary
 * @property {number} overall_pct
 * @property {number} completed_modules
 * @property {number} total_modules
 * @property {boolean} on_track
 * @property {number} days_ahead_or_behind
 * @property {number} streak_days
 * @property {string} projected_completion_date
 * @property {PathwayModule|null} next_module
 * @property {Object<string, number>} domain_progress
 * @property {string} coach_nudge
 */

// ─── Helpers ───

const simulateDelay = () =>
  new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 800));

const shortDelay = () =>
  new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));

// ─── v1 Mock Data ───

const MOCK_RESUME_SKILLS = [
  { name: 'Python', level: 'Beginner' },
  { name: 'SQL', level: 'Intermediate' },
  { name: 'Excel', level: 'Advanced' },
  { name: 'Data Visualization', level: 'Intermediate' },
  { name: 'Communication', level: 'Advanced' },
  { name: 'Statistics', level: 'Intermediate' },
  { name: 'Git', level: 'Beginner' },
  { name: 'Agile', level: 'Intermediate' },
];

const MOCK_JD_SKILLS = [
  { name: 'Python', level: 'Advanced' },
  { name: 'SQL', level: 'Advanced' },
  { name: 'dbt', level: 'Intermediate' },
  { name: 'Data Engineering', level: 'Intermediate' },
  { name: 'Communication', level: 'Advanced' },
  { name: 'Statistics', level: 'Advanced' },
  { name: 'Git', level: 'Intermediate' },
  { name: 'Docker', level: 'Beginner' },
  { name: 'Airflow', level: 'Intermediate' },
  { name: 'Data Visualization', level: 'Advanced' },
];

const MOCK_GAPS = [
  { skill: 'Python', current_level: 'Beginner', required_level: 'Advanced', priority: 'Critical' },
  { skill: 'dbt', current_level: 'Beginner', required_level: 'Intermediate', priority: 'Critical' },
  { skill: 'Data Engineering', current_level: 'Beginner', required_level: 'Intermediate', priority: 'High' },
  { skill: 'SQL', current_level: 'Intermediate', required_level: 'Advanced', priority: 'High' },
  { skill: 'Docker', current_level: 'Beginner', required_level: 'Beginner', priority: 'Medium' },
  { skill: 'Airflow', current_level: 'Beginner', required_level: 'Intermediate', priority: 'High' },
  { skill: 'Statistics', current_level: 'Intermediate', required_level: 'Advanced', priority: 'Medium' },
  { skill: 'Git', current_level: 'Beginner', required_level: 'Intermediate', priority: 'Medium' },
  { skill: 'Data Visualization', current_level: 'Intermediate', required_level: 'Advanced', priority: 'Low' },
];

const MOCK_MODULES = [
  { id: 'mod-1', title: 'Python Fundamentals for Data', description: 'Master Python basics including data types, control flow, functions, and file I/O. Focus on pandas and numpy for data manipulation.', duration_days: 5, reasoning_trace: 'Your resume lists Excel as your primary data tool, with Python at a beginner level. The JD requires Python at an advanced level for ETL pipelines and data transformations. This foundational module builds the core Python fluency needed before tackling dbt and Airflow, which are Python-dependent tools.', prereqs: [], domain: 'Python', difficulty: 'Foundational' },
  { id: 'mod-2', title: 'Intermediate Python & Scripting', description: 'Advance to OOP, decorators, context managers, and building CLI tools. Write production-quality Python scripts.', duration_days: 4, reasoning_trace: 'The JD expects intermediate-to-advanced Python, including writing reusable ETL scripts and automation. Your current beginner level needs structured progression through intermediate concepts before tackling the data engineering stack.', prereqs: ['mod-1'], domain: 'Python', difficulty: 'Intermediate' },
  { id: 'mod-3', title: 'Advanced SQL & Query Optimization', description: 'Deep dive into window functions, CTEs, query optimization, indexing strategies, and complex joins across large datasets.', duration_days: 3, reasoning_trace: 'Your resume shows intermediate SQL skills, but the role requires advanced SQL including window functions and query optimization for large-scale data warehouses.', prereqs: [], domain: 'Data Engineering', difficulty: 'Intermediate' },
  { id: 'mod-4', title: 'dbt Fundamentals', description: 'Learn dbt (data build tool) for transforming data in the warehouse. Cover models, tests, documentation, and deployment.', duration_days: 4, reasoning_trace: 'dbt is a core requirement in the JD but absent from your resume. This module is sequenced after Python Intermediate and Advanced SQL because dbt requires comfort with both.', prereqs: ['mod-2', 'mod-3'], domain: 'Data Engineering', difficulty: 'Intermediate' },
  { id: 'mod-5', title: 'Docker for Data Engineers', description: 'Containerize data pipelines using Docker. Cover Dockerfiles, docker-compose, and container orchestration basics.', duration_days: 3, reasoning_trace: 'The JD lists Docker as a baseline requirement for deploying data pipelines. Your resume doesn\'t mention containerization experience.', prereqs: ['mod-2'], domain: 'DevOps', difficulty: 'Foundational' },
  { id: 'mod-6', title: 'Apache Airflow Pipeline Orchestration', description: 'Build and manage data pipeline DAGs with Apache Airflow. Cover scheduling, dependency management, monitoring, and alerting.', duration_days: 5, reasoning_trace: 'Airflow is listed as an intermediate requirement in the JD for orchestrating ETL pipelines. This module is placed after Docker and dbt since you\'ll orchestrate dbt runs in Airflow DAGs.', prereqs: ['mod-4', 'mod-5'], domain: 'Data Engineering', difficulty: 'Advanced' },
  { id: 'mod-7', title: 'Advanced Data Visualization & Storytelling', description: 'Elevate your visualization skills from intermediate to advanced. Master complex chart types, dashboard design, and data storytelling.', duration_days: 3, reasoning_trace: 'Your resume shows intermediate data visualization skills, but the JD requires advanced capability for creating executive dashboards.', prereqs: [], domain: 'Communication', difficulty: 'Intermediate' },
  { id: 'mod-8', title: 'Git Workflows & Collaboration', description: 'Move beyond basic Git to branching strategies, pull request workflows, code review practices, and CI/CD integration.', duration_days: 2, reasoning_trace: 'Your resume shows beginner-level Git, but the role requires intermediate proficiency for collaborative development.', prereqs: [], domain: 'DevOps', difficulty: 'Foundational' },
];

const MOCK_CHAT_REPLIES = [
  "That's a great question! Module 1 (Python Fundamentals) is first because Python is the foundation for dbt and Airflow — both key requirements in the JD. Without solid Python fluency, the later modules would be much harder to absorb. Think of it as building the floor before the walls.",
  "Absolutely, I can help with that! If you're already comfortable with basic Python syntax, you could potentially compress Module 1 from 5 days to 3 and jump into Module 2 sooner. However, I'd recommend still covering pandas and numpy thoroughly since they're heavily used in the data engineering context the JD describes.",
  "The total pathway is about 29 days (roughly 6 weeks at a sustainable pace). If you need a faster track, we could run the SQL and Data Visualization modules in parallel with the Python track, since they're independent skill paths. That could save about a week.",
  "Great observation! Docker is placed after Python scripting intentionally — you'll containerize the Python ETL scripts you build in Module 2, making the Docker learning immediately practical rather than abstract. Context-dependent learning sticks better!",
];

// ─── v2 Mock Data ───

const MOCK_ROLE_SUGGESTIONS = [
  {
    role_id: 'data_analyst',
    title: 'Data Analyst',
    domain: 'Data & Analytics',
    match_score: 0.82,
    matching_skills: ['SQL', 'Excel', 'Data Visualization', 'Statistics', 'Communication'],
    gap_skills: ['Tableau', 'Power BI'],
    upskilling_effort: 'low',
    explanation: 'Your strong Excel and SQL foundation, combined with intermediate data visualization skills, makes you a natural fit for a Data Analyst position. Only light upskilling in BI tools like Tableau or Power BI would be needed.',
    avg_salary_inr: '8–14 LPA',
    growth_trajectory: 'Data Analyst → Senior Analyst → Analytics Lead → Head of Data',
  },
  {
    role_id: 'business_analyst',
    title: 'Business Analyst',
    domain: 'Operations',
    match_score: 0.76,
    matching_skills: ['Excel', 'Communication', 'SQL', 'Agile', 'Data Visualization'],
    gap_skills: ['JIRA', 'Stakeholder Management'],
    upskilling_effort: 'low',
    explanation: 'Your advanced communication and Excel skills, combined with Agile methodology knowledge, align closely with Business Analyst requirements. The gap is primarily in formal stakeholder management and JIRA proficiency.',
    avg_salary_inr: '7–12 LPA',
    growth_trajectory: 'Business Analyst → Senior BA → Product Owner → Director of Product',
  },
  {
    role_id: 'data_engineer',
    title: 'Data Engineer',
    domain: 'Data & Analytics',
    match_score: 0.42,
    matching_skills: ['SQL', 'Python', 'Git'],
    gap_skills: ['dbt', 'Airflow', 'Docker', 'Spark', 'AWS/GCP'],
    upskilling_effort: 'high',
    explanation: 'While you have foundational SQL and beginner Python, the Data Engineer role requires advanced proficiency across multiple tools in the modern data stack. Significant upskilling in dbt, Airflow, Docker, and cloud platforms would be needed.',
    avg_salary_inr: '12–22 LPA',
    growth_trajectory: 'Data Engineer → Senior DE → Staff Engineer → Principal Engineer',
  },
  {
    role_id: 'analytics_engineer',
    title: 'Analytics Engineer',
    domain: 'Data & Analytics',
    match_score: 0.55,
    matching_skills: ['SQL', 'Excel', 'Statistics', 'Git'],
    gap_skills: ['dbt', 'Python', 'Data Modeling'],
    upskilling_effort: 'medium',
    explanation: 'Analytics Engineering sits between your current analyst skillset and the target Data Engineer role. Your intermediate SQL is a strong start, but you\'d need to develop dbt expertise and stronger Python skills for data transformation work.',
    avg_salary_inr: '10–18 LPA',
    growth_trajectory: 'Analytics Engineer → Senior AE → Analytics Lead → Head of Analytics',
  },
  {
    role_id: 'product_manager',
    title: 'Product Manager (Data Products)',
    domain: 'Product',
    match_score: 0.61,
    matching_skills: ['Communication', 'Agile', 'Data Visualization', 'Statistics', 'SQL'],
    gap_skills: ['Product Strategy', 'Wireframing', 'A/B Testing'],
    upskilling_effort: 'medium',
    explanation: 'Your blend of analytical skills (SQL, Statistics) with strong communication and Agile experience positions you well for a data-focused Product Manager role. The gap is in product-specific skills like strategy frameworks and experimentation design.',
    avg_salary_inr: '14–25 LPA',
    growth_trajectory: 'Product Manager → Senior PM → Group PM → VP Product',
  },
];

const MOCK_RESOURCES = {
  'mod-1': {
    module_id: 'mod-1',
    resources: [
      { title: 'Python for Everybody — Dr. Chuck', source: 'Coursera', source_type: 'video_course', is_free: true, duration_hours: 30, url: 'https://www.coursera.org/specializations/python' },
      { title: 'Automate the Boring Stuff with Python', source: 'automatetheboringstuff.com', source_type: 'book', is_free: true, duration_hours: 20, url: 'https://automatetheboringstuff.com' },
      { title: 'Python Crash Course (3rd Ed)', source: 'No Starch Press', source_type: 'book', is_free: false, duration_hours: 25, url: 'https://nostarch.com/python-crash-course-3rd-edition' },
      { title: 'Real Python — Pandas Tutorial', source: 'Real Python', source_type: 'article', is_free: true, duration_hours: 4, url: 'https://realpython.com/pandas-python-explore-dataset/' },
    ],
    projects: [
      { title: 'Personal Expense Tracker', description: 'Build a CLI app that reads CSV expense data and prints monthly summaries using pandas. Practice file I/O, data types, and basic data manipulation.', what_it_demonstrates: ['pandas', 'file I/O', 'data types'], difficulty: 'starter', estimated_days: 2, tech_stack: ['Python', 'pandas', 'CSV'] },
      { title: 'Weather Data Pipeline', description: 'Fetch weather data from a free API, clean it with pandas, and generate weekly trend reports. Introduces API calls, JSON parsing, and data cleaning.', what_it_demonstrates: ['API calls', 'JSON parsing', 'pandas'], difficulty: 'intermediate', estimated_days: 3, tech_stack: ['Python', 'pandas', 'requests'] },
      { title: 'Sales Dashboard Data Prep', description: 'Process a messy multi-sheet Excel workbook into clean, analysis-ready CSV files. Handle missing values, type conversions, and cross-sheet joins — mimicking real corporate data work.', what_it_demonstrates: ['data cleaning', 'Excel parsing', 'production scripting'], difficulty: 'portfolio', estimated_days: 4, tech_stack: ['Python', 'pandas', 'openpyxl'] },
    ],
    curator_note: 'Start with the Coursera course for structure, then immediately apply it in the Starter project — doing both in parallel cuts learning time significantly.',
  },
};

// Generate default mock resources for any module
function getDefaultMockResources(moduleId) {
  if (MOCK_RESOURCES[moduleId]) return MOCK_RESOURCES[moduleId];
  return {
    module_id: moduleId,
    resources: [
      { title: 'Official Documentation', source: 'docs', source_type: 'documentation', is_free: true, duration_hours: null, url: '#' },
      { title: 'FreeCodeCamp Tutorial', source: 'FreeCodeCamp', source_type: 'video_course', is_free: true, duration_hours: 8, url: '#' },
      { title: 'Udemy Complete Course', source: 'Udemy', source_type: 'video_course', is_free: false, duration_hours: 20, url: '#' },
    ],
    projects: [
      { title: 'Quick Start Exercise', description: 'Build a minimal working example that covers the core concepts. Focus on getting something running end-to-end rather than perfection.', what_it_demonstrates: ['core concepts', 'setup'], difficulty: 'starter', estimated_days: 1, tech_stack: ['varies'] },
      { title: 'Guided Mini-Project', description: 'Follow along with a structured tutorial project, then modify it to match your domain context. This bridges theory and practical application.', what_it_demonstrates: ['practical application', 'customization'], difficulty: 'intermediate', estimated_days: 3, tech_stack: ['varies'] },
      { title: 'Portfolio Capstone', description: 'Design and build an original project that demonstrates this skill in a real-world scenario. Document your approach and results for your portfolio.', what_it_demonstrates: ['independent thinking', 'production quality'], difficulty: 'portfolio', estimated_days: 5, tech_stack: ['varies'] },
    ],
    curator_note: 'Start with the documentation to understand the fundamentals, then jump into the starter project to build muscle memory through practice.',
  };
}

// ─── Track Mock Data ───

const MOCK_SIMPLE_MODULES = [
  { id: 's-1', title: 'Python Basics: Variables & Data Types', description: 'Gentle introduction to Python: variables, strings, numbers, lists, and dictionaries.', duration_days: 3, reasoning_trace: 'Starting with the absolute basics ensures no gaps in foundational understanding. This gentle pace lets you build confidence before increasing complexity.', prereqs: [], domain: 'Python', difficulty: 'Foundational', track: 'simple', week_start: 1, week_end: 1, parallel: false },
  { id: 's-2', title: 'Python Control Flow & Functions', description: 'If/else, loops, functions, and error handling. Lots of hands-on exercises.', duration_days: 3, reasoning_trace: 'Building on basics with control flow. Extra practice time is built in for this track to ensure deep understanding before moving to libraries.', prereqs: ['s-1'], domain: 'Python', difficulty: 'Foundational', track: 'simple', week_start: 2, week_end: 2, parallel: false },
  { id: 's-3', title: 'Python: Pandas for Data Analysis', description: 'DataFrames, reading CSV/Excel, filtering, grouping, and basic visualizations with pandas.', duration_days: 4, reasoning_trace: 'Pandas is the bridge between your Excel skills and Python data work. Extra time allocated to practice with familiar Excel-like operations in a new environment.', prereqs: ['s-2'], domain: 'Python', difficulty: 'Foundational', track: 'simple', week_start: 3, week_end: 3, parallel: false },
  { id: 's-4', title: 'Python: OOP & Scripting', description: 'Object-oriented programming, modules, packages, and writing reusable scripts.', duration_days: 4, reasoning_trace: 'OOP concepts are essential for writing maintainable ETL code. This module takes a gentle approach with lots of refactoring exercises.', prereqs: ['s-3'], domain: 'Python', difficulty: 'Intermediate', track: 'simple', week_start: 4, week_end: 5, parallel: false },
  { id: 's-5', title: 'SQL: Window Functions Deep Dive', description: 'ROW_NUMBER, RANK, LAG/LEAD, running totals, and moving averages.', duration_days: 3, reasoning_trace: 'Building on your intermediate SQL to close the advanced gap. Window functions are the most requested advanced SQL skill in data engineering roles.', prereqs: [], domain: 'Data Engineering', difficulty: 'Intermediate', track: 'simple', week_start: 5, week_end: 6, parallel: false },
  { id: 's-6', title: 'SQL: CTEs & Query Optimization', description: 'Common table expressions, query plans, indexing strategies, and performance tuning.', duration_days: 3, reasoning_trace: 'After window functions, CTEs and optimization complete the advanced SQL toolkit needed for the role.', prereqs: ['s-5'], domain: 'Data Engineering', difficulty: 'Intermediate', track: 'simple', week_start: 6, week_end: 7, parallel: false },
  { id: 's-7', title: 'Git Essentials & Collaboration', description: 'Branching, merging, pull requests, and collaborative workflows.', duration_days: 2, reasoning_trace: 'Version control is a foundational skill needed for all subsequent technical work. Placed here to ensure Git comfort before dbt and Docker modules.', prereqs: [], domain: 'DevOps', difficulty: 'Foundational', track: 'simple', week_start: 7, week_end: 7, parallel: false },
  { id: 's-8', title: 'dbt: Getting Started', description: 'Install dbt, write your first models, run tests, and generate documentation.', duration_days: 4, reasoning_trace: 'dbt combines SQL and Python knowledge. Placed after both Python OOP and Advanced SQL so you have all prerequisites covered.', prereqs: ['s-4', 's-6', 's-7'], domain: 'Data Engineering', difficulty: 'Intermediate', track: 'simple', week_start: 8, week_end: 9, parallel: false },
  { id: 's-9', title: 'Docker: Containers from Scratch', description: 'What containers are, writing Dockerfiles, building images, and running containers.', duration_days: 3, reasoning_trace: 'Docker is introduced after Python scripting so you can containerize real Python scripts rather than abstract hello-world examples.', prereqs: ['s-4'], domain: 'DevOps', difficulty: 'Foundational', track: 'simple', week_start: 9, week_end: 10, parallel: false },
  { id: 's-10', title: 'Docker Compose & Multi-Container Apps', description: 'Docker Compose for multi-service setups. Connect databases, apps, and tools.', duration_days: 2, reasoning_trace: 'Extends Docker knowledge to multi-container setups, preparing for Airflow which runs as multiple services.', prereqs: ['s-9'], domain: 'DevOps', difficulty: 'Intermediate', track: 'simple', week_start: 10, week_end: 11, parallel: false },
  { id: 's-11', title: 'Apache Airflow: DAG Fundamentals', description: 'Airflow concepts, writing DAGs, scheduling, and task dependencies.', duration_days: 5, reasoning_trace: 'The capstone module that ties Docker, dbt, and Python together. Extra time allocated for hands-on DAG development and debugging.', prereqs: ['s-8', 's-10'], domain: 'Data Engineering', difficulty: 'Advanced', track: 'simple', week_start: 11, week_end: 13, parallel: false },
  { id: 's-12', title: 'Data Visualization: Dashboards & Storytelling', description: 'Advanced chart types, dashboard design principles, and presenting insights to stakeholders.', duration_days: 3, reasoning_trace: 'Placed at the end as a capstone communication skill. Builds on existing intermediate visualization skills.', prereqs: [], domain: 'Communication', difficulty: 'Intermediate', track: 'simple', week_start: 13, week_end: 14, parallel: false },
];

const MOCK_MEDIUM_MODULES = MOCK_MODULES.map((m, i) => ({
  ...m,
  track: 'medium',
  week_start: Math.floor(i * 0.9) + 1,
  week_end: Math.floor(i * 0.9) + Math.ceil(m.duration_days / 5) + 1,
  parallel: false,
}));

const MOCK_HARD_MODULES = [
  { id: 'h-1', title: 'Python Intensive: Basics to OOP', description: 'Compressed Python track: variables through OOP, pandas, and scripting in one intensive module.', duration_days: 5, reasoning_trace: 'Compressed from 3 modules into 1 intensive sprint. Assumes self-discipline and prior programming exposure (your Excel VBA or formula skills transfer here).', prereqs: [], domain: 'Python', difficulty: 'Intermediate', track: 'hard', week_start: 1, week_end: 1, parallel: false },
  { id: 'h-2', title: 'Advanced SQL Masterclass', description: 'Window functions, CTEs, optimization, and complex joins — all in one sprint.', duration_days: 3, reasoning_trace: 'Your intermediate SQL means we can skip basics and compress advanced topics into a focused sprint. You already know JOINs and subqueries.', prereqs: [], domain: 'Data Engineering', difficulty: 'Advanced', track: 'hard', week_start: 1, week_end: 1, parallel: true },
  { id: 'h-3', title: 'dbt + Docker Fast Track', description: 'Learn dbt and Docker together — containerized dbt workflows from day one.', duration_days: 4, reasoning_trace: 'Combining dbt and Docker learning maximizes efficiency. You learn both tools in context of each other rather than in isolation.', prereqs: ['h-1', 'h-2'], domain: 'Data Engineering', difficulty: 'Intermediate', track: 'hard', week_start: 2, week_end: 2, parallel: false },
  { id: 'h-4', title: 'Airflow: Production Pipeline Orchestration', description: 'Build production-grade Airflow DAGs that orchestrate dbt runs and Python ETL scripts in Docker.', duration_days: 4, reasoning_trace: 'Jumps straight to production patterns. You\'ll have dbt and Docker from the previous module, so Airflow orchestration becomes the integration layer.', prereqs: ['h-3'], domain: 'Data Engineering', difficulty: 'Advanced', track: 'hard', week_start: 3, week_end: 3, parallel: false },
  { id: 'h-5', title: 'Git + CI/CD for Data Pipelines', description: 'Advanced Git workflows plus CI/CD pipeline setup for automated testing and deployment.', duration_days: 2, reasoning_trace: 'Compressed Git module that goes beyond basics into CI/CD — a stretch goal that exceeds JD requirements and demonstrates senior-level DevOps thinking.', prereqs: ['h-1'], domain: 'DevOps', difficulty: 'Advanced', track: 'hard', week_start: 3, week_end: 3, parallel: true, stretch: true },
];

// ─── v1 API Functions ───

export async function parseDocuments(resumeText, jdText) {
  await simulateDelay();
  return {
    skills_resume: MOCK_RESUME_SKILLS,
    skills_jd: MOCK_JD_SKILLS,
    raw_resume: resumeText || 'Mock parsed resume text...',
    raw_jd: jdText || 'Mock parsed JD text...',
  };
}

export async function analyzeGap(skillsResume, skillsJd) {
  await simulateDelay();
  return { gaps: MOCK_GAPS, readiness_score: 42 };
}

export async function generatePathway(gaps, userContext) {
  await simulateDelay();
  return { modules: MOCK_MODULES };
}

export async function chatWithCoach(message, pathwayContext) {
  await simulateDelay();
  const replyIndex = Math.floor(Math.random() * MOCK_CHAT_REPLIES.length);
  return { reply: MOCK_CHAT_REPLIES[replyIndex] };
}

// ─── v2 API Functions ───

/**
 * Get alternative role suggestions based on resume skills.
 * @param {ParsedSkill[]} resumeSkills
 * @param {string} targetRole
 * @param {number} [topK=5]
 * @returns {Promise<RoleSuggestionsResponse>}
 */
export async function suggestRoles(resumeSkills, targetRole, topK = 5) {
  await simulateDelay();
  // When real API is ready:
  // const { data } = await api.post('/api/v2/suggest-roles', { resume_skills: resumeSkills, target_role: targetRole, top_k: topK });
  // return data;
  return {
    suggestions: MOCK_ROLE_SUGGESTIONS.slice(0, topK),
    current_role_score: 0.42,
  };
}

/**
 * Fetch resources and project ideas for a specific module (lazy-loaded).
 * @param {string} moduleId
 * @param {string} skill
 * @param {string} level
 * @param {string} domainContext
 * @param {string} userBackground
 * @returns {Promise<ModuleResources>}
 */
export async function fetchModuleResources(moduleId, skill, level, domainContext, userBackground) {
  await shortDelay();
  // When real API is ready:
  // const { data } = await api.post('/api/v2/resources', { module_id: moduleId, skill, level, domain_context: domainContext, user_background: userBackground });
  // return data;
  return getDefaultMockResources(moduleId);
}

/**
 * Generate all three learning track variants.
 * @param {GapItem[]} gaps
 * @param {Object} userContext
 * @returns {Promise<AllTracks>}
 */
export async function generateAllTracks(gaps, userContext) {
  await simulateDelay();
  // When real API is ready:
  // const { data } = await api.post('/api/v2/pathway-tracks', { gaps, user_context: userContext });
  // return data;
  return {
    simple: MOCK_SIMPLE_MODULES,
    medium: MOCK_MEDIUM_MODULES,
    hard: MOCK_HARD_MODULES,
    simple_timeline: { total_weeks: 14, total_modules: 12, parallel_modules: 0, domains_covered: ['Python', 'Data Engineering', 'DevOps', 'Communication'], completion_date_estimate: 'Late June 2025' },
    medium_timeline: { total_weeks: 7, total_modules: 8, parallel_modules: 0, domains_covered: ['Python', 'Data Engineering', 'DevOps', 'Communication'], completion_date_estimate: 'Early May 2025' },
    hard_timeline: { total_weeks: 3, total_modules: 5, parallel_modules: 2, domains_covered: ['Python', 'Data Engineering', 'DevOps'], completion_date_estimate: 'Mid-April 2025' },
  };
}

/**
 * Save full progress state. Reads/writes localStorage for MVP.
 * @param {string} userId
 * @param {string} pathwayId
 * @param {string} track
 * @param {ModuleStatus[]} moduleStatuses
 * @returns {Promise<ProgressSummary>}
 */
export async function saveProgress(userId, pathwayId, track, moduleStatuses) {
  await shortDelay();
  const data = { user_id: userId, pathway_id: pathwayId, track, module_statuses: moduleStatuses, last_active: new Date().toISOString() };
  localStorage.setItem('skillbridge_progress', JSON.stringify(data));
  return computeProgressSummary(moduleStatuses, track);
}

/**
 * Update a single module status. Reads/writes localStorage for MVP.
 * @param {string} userId
 * @param {string} pathwayId
 * @param {string} moduleId
 * @param {'not_started'|'in_progress'|'completed'} status
 * @param {number|null} [selfRating]
 * @param {string|null} [notes]
 * @returns {Promise<ProgressSummary>}
 */
export async function updateModuleStatus(userId, pathwayId, moduleId, status, selfRating = null, notes = null) {
  await shortDelay();
  // Read existing
  const stored = JSON.parse(localStorage.getItem('skillbridge_progress') || '{}');
  const statuses = stored.module_statuses || [];
  const idx = statuses.findIndex((s) => s.module_id === moduleId);
  const now = new Date().toISOString();
  const entry = {
    module_id: moduleId,
    status,
    started_at: status === 'in_progress' ? now : (idx >= 0 ? statuses[idx].started_at : null),
    completed_at: status === 'completed' ? now : null,
    self_rating: selfRating,
    notes,
  };
  if (idx >= 0) statuses[idx] = entry;
  else statuses.push(entry);
  stored.module_statuses = statuses;
  stored.last_active = now;
  localStorage.setItem('skillbridge_progress', JSON.stringify(stored));
  return computeProgressSummary(statuses, stored.track || 'medium');
}

/**
 * Get progress from localStorage.
 * @param {string} userId
 * @param {string} pathwayId
 * @returns {Promise<ProgressSummary|null>}
 */
export async function getProgress(userId, pathwayId) {
  const stored = JSON.parse(localStorage.getItem('skillbridge_progress') || 'null');
  if (!stored) return null;
  return computeProgressSummary(stored.module_statuses || [], stored.track || 'medium');
}

/** Compute progress summary from module statuses (client-side for MVP). */
function computeProgressSummary(moduleStatuses, track) {
  const allModules = track === 'simple' ? MOCK_SIMPLE_MODULES : track === 'hard' ? MOCK_HARD_MODULES : MOCK_MEDIUM_MODULES;
  const total = allModules.length;
  const completed = moduleStatuses.filter((s) => s.status === 'completed').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Domain progress
  const domainProgress = {};
  const domains = [...new Set(allModules.map((m) => m.domain))];
  domains.forEach((d) => {
    const domainMods = allModules.filter((m) => m.domain === d);
    const domainDone = domainMods.filter((m) => moduleStatuses.some((s) => s.module_id === m.id && s.status === 'completed')).length;
    domainProgress[d] = domainMods.length > 0 ? Math.round((domainDone / domainMods.length) * 100) : 0;
  });

  // Streak (mocked for MVP)
  const streak = completed > 0 ? Math.min(completed * 2, 14) : 0;
  const daysAhead = completed > 0 ? Math.floor(completed * 0.5) - 1 : 0;

  // Next module
  const completedIds = new Set(moduleStatuses.filter((s) => s.status === 'completed').map((s) => s.module_id));
  const nextMod = allModules.find((m) => !completedIds.has(m.id)) || null;

  const nudges = [
    `You're making great progress! ${completed} modules down, ${total - completed} to go. Keep the momentum going!`,
    `Nice streak! Your ${Object.entries(domainProgress).find(([, v]) => v > 50)?.[0] || 'overall'} foundations are building nicely. Keep pushing forward this week.`,
    `You're ${daysAhead >= 0 ? `${daysAhead} days ahead` : `${Math.abs(daysAhead)} days behind`} schedule — ${daysAhead >= 0 ? 'fantastic pace!' : 'you\'ve got this, just stay consistent!'}`,
  ];

  return {
    overall_pct: pct,
    completed_modules: completed,
    total_modules: total,
    on_track: daysAhead >= 0,
    days_ahead_or_behind: daysAhead,
    streak_days: streak,
    projected_completion_date: track === 'simple' ? 'Late June 2025' : track === 'hard' ? 'Mid-April 2025' : 'Early May 2025',
    next_module: nextMod,
    domain_progress: domainProgress,
    coach_nudge: nudges[Math.floor(Math.random() * nudges.length)],
  };
}

export default api;
