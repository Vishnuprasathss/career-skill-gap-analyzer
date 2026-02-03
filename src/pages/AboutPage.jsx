import React from 'react';
import './AboutPage.css';

export default function AboutPage() {
    return (
        <div className="about-page-wrapper">
            {/* Hero Section */}
            <section className="about-hero">
                <div className="hero-content">
                    <h1 className="about-headline">Bridging the Gap to Your Dream Career</h1>
                    <p className="about-subheadline">
                        SkillGap Analyzer leverages advanced AI to map your unique professional DNA against industry standards, giving you a clear roadmap to success.
                    </p>
                </div>
            </section>

            <div className="about-container">
                {/* Mission Grid */}
                <section className="about-grid-section">
                    <h2 className="section-title">Our Core Values</h2>
                    <div className="values-grid">
                        <div className="value-card">
                            <span className="value-icon">🎯</span>
                            <h3 className="value-title">Precision Analysis</h3>
                            <p className="value-desc">
                                We don't guess. Our AI analyzes thousands of job descriptions to understand exactly what the market demands right now.
                            </p>
                        </div>
                        <div className="value-card">
                            <span className="value-icon">🚀</span>
                            <h3 className="value-title">Accelerated Growth</h3>
                            <p className="value-desc">
                                Stop wasting time on irrelevant skills. Focus on the high-impact gaps that stand between you and your next promotion.
                            </p>
                        </div>
                        <div className="value-card">
                            <span className="value-icon">🛡️</span>
                            <h3 className="value-title">Unbiased Feedback</h3>
                            <p className="value-desc">
                                Get objective, data-driven insights into your capabilities. No sugar-coating, just actionable reality.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Story / How it works */}
                <section className="story-section">
                    <div className="story-content">
                        <h2 className="section-title" style={{ textAlign: 'center', border: 'none' }}>How It Works</h2>
                        <p className="story-text">
                            It starts with your resume. We parse your professional history and screen it against top-tier requirements.
                            Then, our interactive assessment engine verifies your claimed skills through adaptive testing.
                            The result is a comprehensive <strong>Gap Analysis Report</strong>—your personal blueprint for career acceleration.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
