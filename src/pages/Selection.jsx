import { useNavigate } from 'react-router-dom';

export default function Selection() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-cream px-4">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-display font-black text-text-base tracking-tight mb-4">
          Skill<span className="text-primary">Bridge</span>
        </h1>
        <p className="text-text-muted font-body text-lg">Select your portal to continue</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
        {/* Admin Card */}
        <button 
          onClick={() => navigate('/login?role=admin')}
          className="group relative auth-card flex flex-col items-center p-12 hover:border-primary border-2 border-transparent transition-all duration-300"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <span className="text-4xl text-primary">🛡️</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-text-base mb-2">Administrator</h2>
          <p className="text-text-muted text-sm text-center">Manage users, tracks, and view analytics</p>
        </button>

        {/* Student Card */}
        <button 
          onClick={() => navigate('/login?role=user')}
          className="group relative auth-card flex flex-col items-center p-12 hover:border-success border-2 border-transparent transition-all duration-300"
        >
          <div className="w-20 h-20 bg-success-bg rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <span className="text-4xl text-success">🎓</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-text-base mb-2">User</h2>
          <p className="text-text-muted text-sm text-center">Access personalized learning pathways</p>
        </button>
      </div>

      <footer className="mt-20 text-text-hint text-xs font-mono uppercase tracking-widest">
        © 2026 SkillBridge Engineering Project
      </footer>
    </div>
  );
}