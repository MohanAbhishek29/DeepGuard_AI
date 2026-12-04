import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoImg from '../../assets/DeepGuard_AI_App_logo.png';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const scrollToSection = (e, sectionId) => {
    if (location.pathname !== '/' && location.pathname !== '/website') {
      // If on console page, let link navigate to /#sectionId
      return;
    }
    e.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      const headerH = 70;
      const pos = el.getBoundingClientRect().top + window.pageYOffset - headerH - 16;
      window.scrollTo({ top: pos, behavior: 'smooth' });
    }
    setIsMobileOpen(false);
  };

  return (
    <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="hdr-inner">
        <Link to="/" className="hdr-brand">
          <img src={logoImg} alt="DeepGuard AI Logo" className="hdr-logo" />
          <div className="hdr-brandtext">
            <span className="hdr-name">DeepGuard AI</span>
            <span className="hdr-sub">Forensic Research Platform · v2.4</span>
          </div>
        </Link>

        <nav className="hdr-nav" id="desktopNav">
          <a href="#overview" onClick={(e) => scrollToSection(e, 'overview')}>Overview</a>
          <a href="#interactive-demo" onClick={(e) => scrollToSection(e, 'interactive-demo')}>Interactive Demo</a>
          <a href="#signals" onClick={(e) => scrollToSection(e, 'signals')}>Detection Signals</a>
          <a href="#architecture" onClick={(e) => scrollToSection(e, 'architecture')}>Architecture</a>
          <a href="#results" onClick={(e) => scrollToSection(e, 'results')}>Results</a>
          <a href="#team" onClick={(e) => scrollToSection(e, 'team')}>Research Team</a>
          <Link to="/evidence-lens" className="hdr-lens-nav-link" title="Open Tri-Signal Evidence Lens Workspace">
            🔬 Evidence Lens
          </Link>
        </nav>

        <div className="hdr-actions">
          <ThemeToggle />
          <Link to="/console" className="hdr-cta">
            <span>Open Inspection Console</span>
            <span>→</span>
          </Link>
          <button
            className="nav-toggle-btn"
            id="navToggleBtn"
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileOpen}
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-nav-drawer ${isMobileOpen ? 'open' : ''}`} id="mobileNavDrawer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>Theme Appearance</span>
          <ThemeToggle />
        </div>
        <nav className="mobile-nav-links">
          <a href="#overview" onClick={(e) => scrollToSection(e, 'overview')}>Overview</a>
          <a href="#interactive-demo" onClick={(e) => scrollToSection(e, 'interactive-demo')}>Interactive Forensic Demo</a>
          <a href="#signals" onClick={(e) => scrollToSection(e, 'signals')}>Detection Signals</a>
          <a href="#architecture" onClick={(e) => scrollToSection(e, 'architecture')}>System Architecture</a>
          <a href="#results" onClick={(e) => scrollToSection(e, 'results')}>Empirical Results</a>
          <a href="#team" onClick={(e) => scrollToSection(e, 'team')}>Research Team</a>
          <Link to="/evidence-lens" onClick={() => setIsMobileOpen(false)}>🔬 Tri-Signal Evidence Lens</Link>
        </nav>
        <Link to="/console" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          Open Forensic Inspection Console →
        </Link>
      </div>
    </header>
  );
}
