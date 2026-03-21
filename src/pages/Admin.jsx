import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Admin() {
  const [sections, setSections] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = () => {
    axios.get('http://localhost:8000/api/admin/users')
      .then(res => {
        setSections(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching progress reports:", err);
        setLoading(false);
      });
  };

  if (loading) return <div className="p-10 text-center font-display">Loading Reports...</div>;

  return (
    <div className="min-h-screen bg-cream p-6 md:p-12 font-body">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-display font-bold text-text-base mb-2">Admin Control Center</h1>
          <p className="text-text-muted">Review student progress and professional path distributions.</p>
        </header>

        {Object.keys(sections).length === 0 ? (
          <div className="bg-white p-20 rounded-2xl text-center border border-border">
            <p className="text-text-hint text-lg">No user data available yet.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(sections).map(([role, users]) => (
              <section key={role} className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
                {/* Section Header */}
                <div className="bg-primary/5 px-8 py-4 border-b border-border flex justify-between items-center">
                  <h2 className="text-xl font-bold text-primary flex items-center">
                    <span className="mr-2">📂</span> {role}
                  </h2>
                  <span className="text-xs font-mono font-bold bg-primary text-white px-3 py-1 rounded-full">
                    {users.length} STUDENTS
                  </span>
                </div>

                {/* User Report Grid */}
                <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {users.map(user => (
                    <div key={user.username} className="bg-cream/30 border border-border rounded-xl p-6 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-center mb-4">
                        <div className="overflow-hidden">
                          <p className="font-bold text-text-base truncate" title={user.username}>
                            {user.username}
                          </p>
                          <p className={`text-[10px] font-black uppercase tracking-widest ${
                            user.status === 'Advanced' ? 'text-success' : 'text-accent'
                          }`}>
                            {user.status}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-display font-black text-text-base">{user.score}%</span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="relative w-full bg-white h-3 rounded-full border border-border overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ease-out ${
                            user.score > 75 ? 'bg-success' : 'bg-primary'
                          }`}
                          style={{ width: `${user.score}%` }}
                        ></div>
                      </div>

                      <div className="mt-4 flex justify-between items-center">
                        <span className="text-xs text-text-muted italic">Score based on modules</span>
                        <button 
                          className="text-xs font-bold text-primary hover:underline"
                          onClick={() => alert(`Full report for ${user.username} is being generated...`)}
                        >
                          DOWNLOAD REPORT ↓
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}