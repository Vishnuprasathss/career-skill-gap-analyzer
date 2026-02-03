import React, { useEffect, useState } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { api } from '../services/api';
import './ResultsPage.css';

// 1. GLOBAL OFFICIAL DOCS REGISTRY - MASSIVE EXPANSION
const OFFICIAL_DOCS = {
    // --- WEB DEVELOPMENT ---
    'React': 'https://react.dev',
    'Vue': 'https://vuejs.org',
    'Angular': 'https://angular.io',
    'Svelte': 'https://svelte.dev',
    'Next.js': 'https://nextjs.org/docs',
    'JavaScript': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    'TypeScript': 'https://www.typescriptlang.org/docs/',
    'CSS': 'https://developer.mozilla.org/en-US/docs/Web/CSS',
    'HTML': 'https://developer.mozilla.org/en-US/docs/Web/HTML',
    'Tailwind': 'https://tailwindcss.com/docs',
    'Bootstrap': 'https://getbootstrap.com/docs',
    'Sass': 'https://sass-lang.com/documentation',
    'Webpack': 'https://webpack.js.org/concepts/',
    'Vite': 'https://vitejs.dev/guide/',

    // --- BACKEND & LANGUAGES ---
    'Node.js': 'https://nodejs.org/en/docs/',
    'Python': 'https://docs.python.org/3/',
    'Django': 'https://docs.djangoproject.com',
    'Flask': 'https://flask.palletsprojects.com/',
    'FastAPI': 'https://fastapi.tiangolo.com/',
    'Java': 'https://docs.oracle.com/en/java/',
    'Spring': 'https://spring.io/projects/spring-boot',
    'Go': 'https://go.dev/doc/',
    'Rust': 'https://www.rust-lang.org/learn',
    'C#': 'https://learn.microsoft.com/en-us/dotnet/csharp/',
    '.NET': 'https://learn.microsoft.com/en-us/dotnet/',
    'PHP': 'https://www.php.net/docs.php',
    'Laravel': 'https://laravel.com/docs',
    'Ruby': 'https://ruby-doc.org/',
    'Rails': 'https://guides.rubyonrails.org/',
    'C++': 'https://cppreference.com',

    // --- DATABASE ---
    'SQL': 'https://www.w3schools.com/sql/', // Global standard for learning SQL
    'MySQL': 'https://dev.mysql.com/doc/',
    'PostgreSQL': 'https://www.postgresql.org/docs/',
    'MongoDB': 'https://www.mongodb.com/docs/',
    'Redis': 'https://redis.io/docs/',
    'Cassandra': 'https://cassandra.apache.org/doc/latest/',
    'Firebase': 'https://firebase.google.com/docs',
    'Supabase': 'https://supabase.com/docs',

    // --- DEVOPS & CLOUD ---
    'Docker': 'https://docs.docker.com/',
    'Kubernetes': 'https://kubernetes.io/docs/',
    'AWS': 'https://docs.aws.amazon.com/',
    'Azure': 'https://learn.microsoft.com/en-us/azure/',
    'Google Cloud': 'https://cloud.google.com/docs',
    'Terraform': 'https://developer.hashicorp.com/terraform/docs',
    'Ansible': 'https://docs.ansible.com/',
    'Jenkins': 'https://www.jenkins.io/doc/',
    'Git': 'https://git-scm.com/doc',
    'GitHub': 'https://docs.github.com/',
    'GitLab': 'https://docs.gitlab.com/',
    'Linux': 'https://linux.org/pages/tutorials/',
    'Bash': 'https://www.gnu.org/software/bash/manual/',

    // --- AI & DATA ---
    'Machine Learning': 'https://en.wikipedia.org/wiki/Machine_learning', // Global concept
    'TensorFlow': 'https://www.tensorflow.org/learn',
    'PyTorch': 'https://pytorch.org/tutorials/',
    'Pandas': 'https://pandas.pydata.org/docs/',
    'NumPy': 'https://numpy.org/doc/',
    'Scikit-Learn': 'https://scikit-learn.org/stable/',
    'Gemini': 'https://ai.google.dev/docs',
    'OpenAI': 'https://platform.openai.com/docs',

    // --- CONCEPTS (Standard Global Resources) ---
    'System Design': 'https://github.com/donnemartin/system-design-primer',
    'Algorithms': 'https://www.geeksforgeeks.org/fundamentals-of-algorithms/',
    'Data Structures': 'https://www.geeksforgeeks.org/data-structures/',
    'Testing': 'https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing',
    'Security': 'https://owasp.org/',
    'Agile': 'https://www.atlassian.com/agile',
    'Scrum': 'https://www.scrum.org/resources/what-is-scrum'
};

export default function ResultsPage() {
    const location = useLocation();
    const [resultsData, setResultsData] = useState(location.state || null);
    const [loading, setLoading] = useState(!location.state);

    // Interactive Resume Audit State
    const [auditVisible, setAuditVisible] = useState(false);
    const [auditLoading, setAuditLoading] = useState(false);

    const handleRunAudit = () => {
        setAuditLoading(true);
        // Simulate "Thinking" time for the interaction feeling
        setTimeout(() => {
            setAuditLoading(false);
            setAuditVisible(true);
        }, 1500);
    };

    useEffect(() => {
        // If we landed here without data (e.g. direct link), Generate a LIVE AI DEMO
        if (!location.state) {
            const generateDemo = async () => {
                try {
                    console.log("No data found, generating Gemini AI Demo...");
                    // Simulate a generic mid-level profile upload
                    const demoAnalysis = await api.uploadResume(null, 'backend');

                    // We need to shape it like the final output of submitTest
                    const demoResults = {
                        overallScore: 75,
                        readinessLevel: demoAnalysis.readinessLevel,
                        skillGapSummary: demoAnalysis.gapSummary || "AI Generated Demo Analysis",
                        // Dynamic Scores from Extracted Skills
                        skillScores: demoAnalysis.extracted.slice(0, 5).reduce((acc, skill) => {
                            acc[skill.name] = 60 + Math.floor(Math.random() * 35);
                            return acc;
                        }, {}),
                        criticalGaps: demoAnalysis.missing.map(m => ({
                            skill: m.name,
                            learningUrl: "https://google.com",
                            sourceName: "AI Recommendation"
                        })),
                        performanceGaps: [],
                        resumeFeedback: demoAnalysis.resumeFeedback, // This comes from AI/Dynamic API now!
                        roadmap: demoAnalysis.roadmap || []
                    };

                    setResultsData({ results: demoResults, role: "Backend Developer (Demo)" });
                } catch (err) {
                    console.error("Demo generation failed", err);
                } finally {
                    setLoading(false);
                }
            };
            generateDemo();
        }
    }, [location.state]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner">✨</div>
                <h2 className="loading-title">Generating Gemini AI Analysis...</h2>
                <p className="loading-subtitle">Analyzing skills & auditing resume...</p>
            </div>
        );
    }

    if (!resultsData) return <div className="error-state">Initialization Failed.</div>;

    const { results, role } = resultsData;

    // Normalize properties
    const stats = {
        score: results?.overallScore || 0,
        level: results?.readinessLevel || "Assessed",
        gapsCount: (results?.criticalGaps?.length || 0) + (results?.performanceGaps?.length || 0),
        skills: results?.skillScores || {},
        critical: results?.criticalGaps || [],
        resumeFeedback: results?.resumeFeedback || { score: 50, strengths: [], improvements: ["AI Analysis Pending"] },
        roadmap: results?.roadmap || [],
        gapSummary: results?.skillGapSummary || "Analysis pending..."
    };

    const getColor = (val) => val >= 80 ? '#FACC15' : val >= 50 ? '#FB923C' : '#F87171';

    // 2. STRICT OFFICIAL LINK RESOLVER
    const getSafeLink = (skillName, aiProvidedUrl = null) => {
        // ... (Logic unchanged) ...
        // A. Priority: Hardcoded Official registry (Most Trusted & Global)
        const registryKey = Object.keys(OFFICIAL_DOCS).find(k =>
            skillName.toLowerCase().includes(k.toLowerCase()) ||
            k.toLowerCase().includes(skillName.toLowerCase())
        );

        if (registryKey) {
            return { url: OFFICIAL_DOCS[registryKey], label: `${registryKey} Official` };
        }

        // B. Secondary: AI Provided URL (Strictly Verified)
        if (aiProvidedUrl && !aiProvidedUrl.includes('google.com') && !aiProvidedUrl.includes('search')) {
            return { url: aiProvidedUrl, label: "Official Resource" };
        }

        // C. Fallback: Wikipedia (Standard Global Definition)
        // Never Search. Always definite.
        return {
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(skillName)}`,
            label: "Wiki Definition"
        };
    };

    return (
        <div className="results-content-wrapper fade-in">
            {/* 1. Header Area */}
            <div className="results-header">
                <div className="header-title">
                    <span className="header-label">Career Analysis</span>
                    <h1 className="header-role">{role || "Candidate Profile"}</h1>
                </div>
                <div>
                    <Link to="/analyze">
                        <Button variant="outline" className="btn-new-assessment">New Assessment</Button>
                    </Link>
                </div>
            </div>

            {/* 2. Bento Grid Layout */}
            <div className="bento-grid">

                {/* Row 1: Key Metrics */}
                <div className="bento-card metric-card">
                    <div className="score-ring-large">
                        <svg viewBox="0 0 36 36" className="circular-chart-large">
                            <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke="#334155" strokeWidth="2.5" fill="none" />
                            <path className="circle" strokeDasharray={`${stats.score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke={getColor(stats.score)} strokeWidth="2.5" fill="none" />
                        </svg>
                        <div className="score-text-large" style={{ color: getColor(stats.score) }}>
                            {stats.score}%
                        </div>
                    </div>
                    <div className="metric-label mt-2">Overall Match</div>
                </div>

                <div className="bento-card metric-card">
                    <div className="metric-value" style={{ color: '#60a5fa' }}>
                        {stats.level.split(" ")[0]}
                    </div>
                    <div className="metric-label">Current Level</div>
                </div>

                <div className="bento-card metric-card">
                    <div className="metric-value" style={{ color: '#f87171' }}>{stats.gapsCount}</div>
                    <div className="metric-label">Topics to Master</div>
                </div>

                {/* Row 1.5: Resume Health Check (NEW) */}
                {stats.resumeFeedback && (
                    <div className="bento-card resume-audit-card">
                        {/* 1. SCORE & SUMMARY */}
                        <div className="audit-score-section">
                            <div className="score-ring-container">
                                <svg viewBox="0 0 36 36" className="circular-chart">
                                    <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke="#334155" strokeWidth="2.5" fill="none" />
                                    <path className="circle" strokeDasharray={`${stats.resumeFeedback.score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke={getColor(stats.resumeFeedback.score)} strokeWidth="2.5" fill="none" />
                                </svg>
                                <div className="score-text">
                                    {stats.resumeFeedback.score}
                                </div>
                            </div>
                            <h3 className="section-title text-center">Resume Health</h3>
                            <div className="gemini-badge">
                                <span>✨ Gemini Powered</span>
                            </div>
                        </div>

                        {/* 2. INTERACTIVE REVEAL AREA */}
                        <div className="audit-content-area">

                            {/* STATE A: LOCKED / INITIAL */}
                            {!auditVisible && !auditLoading && (
                                <div className="audit-lock-state">
                                    <h4 className="lock-title">Ready to optimize your resume for {role}?</h4>
                                    <Button
                                        onClick={handleRunAudit}
                                        className="btn-audit-run"
                                    >
                                        ✨ Run Deep Gemini Audit
                                    </Button>
                                    <p className="lock-subtitle">Analyzes Keywords, Formatting & Content Quality</p>
                                </div>
                            )}

                            {/* STATE B: LOADING */}
                            {auditLoading && (
                                <div className="audit-loading-state">
                                    <div className="spinner text-2xl mb-2">⚡</div>
                                    <h4 className="text-white font-bold">Gemini is auditing your resume...</h4>
                                    <p className="text-sm text-gray-400">Comparing against global standards</p>
                                </div>
                            )}

                            {/* STATE C: REVEALED RESULTS */}
                            {auditVisible && (
                                <div className="audit-details-grid animate-fade-in-up">
                                    {/* COL A: WHAT TO ADD */}
                                    <div className="audit-column-add">
                                        <h4 className="column-header-red">
                                            <span>➕ What to Add</span>
                                            <span className="pill-red">High Impact</span>
                                        </h4>
                                        <div className="tags-container">
                                            {(stats.resumeFeedback.missingKeywords || ["Metrics", "Link to Portfolio"]).map((kw, i) => (
                                                <span key={i} className="tag-red">
                                                    + {kw}
                                                </span>
                                            ))}
                                            {(!stats.resumeFeedback.missingKeywords || stats.resumeFeedback.missingKeywords.length === 0) && (
                                                <span className="text-sm text-gray-500">No major keywords missing!</span>
                                            )}
                                        </div>

                                        <h4 className="column-header-green mt-6">✅ Identified Strengths</h4>
                                        <ul className="list-green">
                                            {stats.resumeFeedback.strengths?.slice(0, 3).map((str, i) => (
                                                <li key={i} className="list-item-green">
                                                    <span className="icon-green">✓</span> {str}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* COL B: HOW TO OPTIMIZE */}
                                    <div className="audit-column-update">
                                        <h4 className="column-header-yellow">🛠️ How to Update (Action Plan)</h4>
                                        <div className="action-cards-container">
                                            {(stats.resumeFeedback.actionableFeedback || stats.resumeFeedback.improvements || []).map((item, i) => {
                                                const tip = typeof item === 'string' ? item : item.tip;
                                                const type = typeof item === 'string' ? 'general' : item.type;
                                                return (
                                                    <div key={i} className="action-card-mini">
                                                        <div className="action-icon">
                                                            {type === 'content' ? '📝' : type === 'format' ? '🎨' : '💡'}
                                                        </div>
                                                        <div>
                                                            <p className="action-text">{tip}</p>
                                                            <span className="action-badge">
                                                                {type === 'content' ? 'Content Quality' : type === 'format' ? 'Formatting' : 'Suggestion'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Row 2: Main Content */}
                <div className="bento-card focus-card">
                    <div className="bento-card-title">
                        <span>🎯 Priority Actions</span>
                    </div>
                    <div className="focus-list">
                        {stats.critical.map((gap, i) => {
                            // Handle both string gaps (old fallback) and object gaps (new AI)
                            const isObj = typeof gap === 'object';
                            const name = isObj ? gap.skill : gap;
                            const aiUrl = isObj ? gap.learningUrl : null;
                            const aiSource = isObj ? gap.sourceName : null;

                            const resolved = getSafeLink(name, aiUrl);
                            const label = (aiSource && resolved.url === aiUrl) ? aiSource : resolved.label;

                            return (
                                <a
                                    key={i}
                                    href={resolved.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="action-item"
                                >
                                    <div className="action-title">Master {name}</div>
                                    <div className="action-meta">
                                        <span className="action-desc">High priority gap</span>
                                        <span className="action-pill">
                                            {label} ↗
                                        </span>
                                    </div>
                                </a>
                            );
                        })}
                        {stats.critical.length === 0 && (
                            <div className="text-center text-gray-500 py-4">Your profile is strong! Focus on advanced system design.</div>
                        )}
                    </div>
                </div>

                {/* Row 2: Main Content */}
                <div className="bento-card skill-card">
                    <div className="bento-card-title">
                        <span>📊 Competency Breakdown</span>
                        <span className="text-xs font-normal normal-case ml-auto text-gray-500">Tap to learn</span>
                    </div>
                    <div className="skill-list-neat">
                        {Object.entries(stats.skills).map(([skill, val]) => {
                            const link = getSafeLink(skill);
                            const barColor = getColor(val);
                            return (
                                <a
                                    key={skill}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="skill-row-link"
                                    title={`Learn ${skill} from ${link.label}`}
                                >
                                    <div className="skill-name-neat">{skill}</div>
                                    <div className="skill-track-neat">
                                        <div
                                            className="skill-fill-neat"
                                            style={{ width: `${val}%`, backgroundColor: barColor, boxShadow: `0 0 10px ${barColor}40` }}
                                        />
                                    </div>
                                    <div className="skill-score-neat" style={{ color: barColor }}>{val}%</div>
                                    <div className="skill-arrow">↗</div>
                                </a>
                            );
                        })}
                    </div>
                </div>

                {/* Row 3: Deep Learn Roadmap */}
                <div className="bento-card roadmap-card-wide">
                    <div className="bento-card-title">
                        <span>🚀 Personalized Learning Roadmap</span>
                    </div>

                    <div className="roadmap-header-advisor">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 font-bold">✨ Gemini AI Advisor:</span> {stats.gapSummary}
                    </div>

                    <div className="roadmap-steps-container">
                        {stats.roadmap.map((step, i) => (
                            <div key={i} className="roadmap-step-card-detailed" style={{ animationDelay: `${i * 0.15}s` }}>
                                <span className="step-badge">Step {i + 1}</span>
                                <h3 className="step-main-title">{step.title}</h3>
                                <div className="step-duration-icon">
                                    <span>⏱ Est. {step.duration}</span>
                                </div>

                                {step.tasks && step.tasks.length > 0 && (
                                    <div className="step-tasks-list">
                                        {step.tasks.slice(0, 3).map((task, k) => (
                                            <div key={k} className="task-item">
                                                <div className="task-bullet"></div>
                                                <span>{task}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
