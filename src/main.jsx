import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';

import AppShell from './components/layout/AppShell';
import Selection from './pages/Selection'; 
import Login from './pages/Login';          
import Admin from './pages/Admin';          
import Dashboard from './pages/Dashboard'; // Ensure this exists in src/pages/

// Existing Pages
import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import GapAnalysisPage from './pages/GapAnalysisPage';
import PathwayPage from './pages/PathwayPage';
import RoleSuggestionsPage from './pages/RoleSuggestionsPage';
import TrackSelectorPage from './pages/TrackSelectorPage';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Selection />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route element={<AppShell />}>
          <Route path="/home" element={<LandingPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/gap" element={<GapAnalysisPage />} />
          <Route path="/suggestions" element={<RoleSuggestionsPage />} />
          <Route path="/tracks" element={<TrackSelectorPage />} />
          <Route path="/pathway" element={<PathwayPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
);