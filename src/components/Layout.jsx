import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import AICopilot from './AICopilot';
import './Layout.css';

export default function Layout() {
    return (
        <div className="app-layout">
            <header className="app-header">
                <div className="container header-content">
                    <Link to="/" className="brand-logo">
                        <span style={{ fontSize: '1.5rem' }}>🚀</span>
                        SkillGap
                    </Link>
                    <nav className="main-nav">
                        <Link to="/" className="nav-link">Home</Link>
                        <Link to="/about" className="nav-link">About</Link>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/signup" className="nav-link">Sign Up</Link>
                    </nav>
                </div>
            </header>
            <main className="app-main container">
                <Outlet />
            </main>
            <AICopilot />
            <footer className="app-footer">
                <div className="container text-center">
                    <p className="text-muted">© 2025 Career Skill Gap Analyzer</p>
                </div>
            </footer>
        </div>
    );
}
