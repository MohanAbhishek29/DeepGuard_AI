import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ForensicProvider } from './context/ForensicContext';
import ShowcasePage from './pages/ShowcasePage';
import ConsolePage from './pages/ConsolePage';
import EvidenceLensPage from './pages/EvidenceLensPage';
import NotFoundPage from './pages/NotFoundPage';

// Dynamically adapt to either Vite dev root (/) or FastAPI static mount (/dashboard)
const basename = typeof window !== 'undefined' && window.location.pathname.startsWith('/dashboard')
  ? '/dashboard'
  : '';

export default function App() {
  return (
    <ThemeProvider>
      <ForensicProvider>
        <BrowserRouter basename={basename}>
          <Routes>
            <Route path="/" element={<ShowcasePage />} />
            <Route path="/website" element={<ShowcasePage />} />
            <Route path="/website.html" element={<Navigate to="/website" replace />} />
            <Route path="/console" element={<ConsolePage />} />
            <Route path="/console.html" element={<Navigate to="/console" replace />} />
            <Route path="/evidence-lens" element={<EvidenceLensPage />} />
            <Route path="/evidence-lens.html" element={<Navigate to="/evidence-lens" replace />} />
            <Route path="/lens" element={<Navigate to="/evidence-lens" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ForensicProvider>
    </ThemeProvider>
  );
}

