import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail");

  useEffect(() => {
    if (!userEmail) navigate('/login');
  }, [userEmail, navigate]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/update-skills', { 
        username: userEmail, 
        resume_text: skills 
      });
      
      if (res.data.status === "success") {
        // SAVE THE CATEGORY - This fixes the empty "Tracks" and "Pathway" pages
        localStorage.setItem("userCategory", res.data.category);
        alert(`Path Identified: ${res.data.category}`);
        navigate('/tracks'); 
      }
    } catch (err) {
      alert("Error updating profile. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-cream p-6">
      <div className="w-full max-w-2xl bg-white p-10 shadow-xl rounded-2xl border-t-4 border-primary">
        <h2 className="text-3xl font-display font-bold text-center mb-4">Skill Analysis</h2>
        <p className="text-text-muted text-center mb-8">Paste your skills to generate your learning roadmap.</p>
        
        <form onSubmit={handleAnalyze} className="space-y-6">
          <textarea 
            className="w-full min-h-[200px] p-4 border rounded-xl focus:ring-2 focus:ring-primary outline-none" 
            placeholder="e.g., HTML, CSS, React, JavaScript..."
            value={skills}
            required
            onChange={(e) => setSkills(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-opacity-90 transition-all"
          >
            {loading ? 'Analyzing...' : 'Identify My Role'}
          </button>
        </form>
      </div>
    </div>
  );
}