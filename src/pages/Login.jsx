import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const role = searchParams.get('role') || 'user';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? 'register' : 'login';
    try {
      const res = await axios.post(`http://localhost:8000/api/${endpoint}`, { ...form, role });
      
      if (res.data.status === "success") {
  localStorage.setItem("userEmail", form.username);
  
  if (role === 'admin') {
    navigate('/admin');
  } else {
    // This MUST match the path in main.jsx exactly
    navigate('/dashboard'); 
  }
}
    } catch (err) {
      alert(err.response?.data?.detail || "Authentication Error");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-cream p-4 font-body">
      <div className="auth-card w-full max-w-md shadow-xl border-t-4 border-primary">
        <h2 className="text-3xl font-display font-bold mb-8 text-center text-text-base">
          {isRegister ? 'Join SkillBridge' : 'Welcome Back'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="email" 
            className="input-field" 
            placeholder="Email Address" 
            required
            onChange={e => setForm({...form, username: e.target.value})} 
          />
          
          <input 
            type="password" 
            className="input-field" 
            placeholder="Password" 
            required
            onChange={e => setForm({...form, password: e.target.value})} 
          />

          <button type="submit" className="btn-auth w-full py-3 rounded-lg font-bold text-white bg-primary hover:bg-opacity-90 transition-all">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-muted">
          {isRegister ? "Already a member?" : "New to SkillBridge?"}{' '}
          <span 
            className="text-primary font-bold cursor-pointer hover:underline" 
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Sign In' : 'Register Now'}
          </span>
        </p>
      </div>
    </div>
  );
}