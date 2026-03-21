import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import UploadPage from './pages/UploadPage';
import Admin from './pages/Admin';
import Tracks from './pages/Tracks'; // Added placeholder for your tracks page

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/tracks" element={<Tracks />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}