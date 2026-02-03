import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import ResumeUpload from '../components/ResumeUpload';
import SkillTest from '../components/SkillTest';
import { api } from '../services/api';
import './AnalyzePage.css';
import { GLOBAL_ROLES } from '../data/roles';
import { Search } from 'lucide-react';

export default function AnalyzePage() {
    const navigate = useNavigate();
    const [step, setStep] = useState('upload'); // upload, review, test
    const [selectedRole, setSelectedRole] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [extractedSkills, setExtractedSkills] = useState([]);
    const [missingSkills, setMissingSkills] = useState([]);
    const [questions, setQuestions] = useState([]);


    // Derived State for Filtering
    const filteredRoles = searchQuery
        ? GLOBAL_ROLES.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
        : GLOBAL_ROLES.slice(0, 8); // Show popular 8 by default

    const isCustomRole = searchQuery && filteredRoles.length === 0;

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        // smooth scroll to upload if needed, or just highlight
    };

    const handleCustomRole = () => {
        const custom = { id: 'custom', name: searchQuery, icon: '✨', category: 'Custom' };
        setSelectedRole(custom);
    };

    const [readiness, setReadiness] = useState(null);
    const [resumeAnalysis, setResumeAnalysis] = useState(null); // Store full analysis including resumeFeedback

    const handleUploadComplete = async (file) => {
        if (!selectedRole) {
            alert("Please select a target role first!");
            return;
        }
        setLoading(true);
        try {
            // Capture FULL response including resumeFeedback, extracted, missing, etc.
            const fullAnalysis = await api.uploadResume(file, selectedRole.id);
            if (!fullAnalysis) throw new Error("Analysis returned empty");
            setResumeAnalysis(fullAnalysis);

            setExtractedSkills(fullAnalysis.extracted || []);
            setMissingSkills(fullAnalysis.missing || []);
            setReadiness({
                level: fullAnalysis.readinessLevel || "Inferred",
                summary: fullAnalysis.gapSummary || "Analysis complete"
            });
            setStep('review');
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setLoading(false);
        }
    };

    // ... (rest of code) ...

    {/* Review Step */ }


    const startTest = async () => {
        setLoading(true);
        try {
            const quiz = await api.getQuestions(extractedSkills);
            setQuestions(quiz);
            setStep('test');
        } catch (error) {
            console.error('Failed to get questions', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTestComplete = async (answers) => {
        setLoading(true);
        try {
            const testResults = await api.submitTest(answers, extractedSkills, selectedRole.id);
            // Merge the initial Resume Feedback into the final Test Results
            const finalResults = {
                ...testResults,
                resumeFeedback: resumeAnalysis?.resumeFeedback || testResults.resumeFeedback
            };
            navigate('/results', { state: { results: finalResults, role: selectedRole.name } });
        } catch (error) {
            console.error('Submission failed', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="analyze-page-wrapper">
            {step === 'upload' && (
                <>
                    <div className="analyze-header">
                        <h1 className="analyze-title">Find Your Missing Skills</h1>
                        <p className="analyze-subtitle">Search for any job role and upload your resume to get started</p>
                    </div>

                    <div className="role-search-container">
                        <Search className="search-icon" />
                        <input
                            type="text"
                            className="role-search-input"
                            placeholder="Search your dream role... (e.g. 'Project Manager')"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="section-label">
                        {searchQuery ? 'Search Results' : 'Popular Roles'}
                    </div>

                    <div className="role-grid-dynamic">
                        {filteredRoles.map((r, idx) => (
                            <div
                                key={r.id}
                                className={`role-card-compact ${selectedRole?.id === r.id ? 'selected' : ''}`}
                                onClick={() => handleRoleSelect(r)}
                                style={{ animationDelay: `${idx * 0.05}s` }}
                            >
                                <span className="role-icon-small">{r.icon}</span>
                                <div className="role-info">
                                    <span className="role-name-small">{r.name}</span>
                                    <span className="role-category">{r.category}</span>
                                </div>
                            </div>
                        ))}

                        {isCustomRole && (
                            <div
                                className={`custom-role-prompt ${selectedRole?.id === 'custom' && selectedRole?.name === searchQuery ? 'selected' : ''}`}
                                onClick={handleCustomRole}
                            >
                                <p className="font-semibold text-blue-600">
                                    Use "{searchQuery}"
                                </p>
                                <p className="text-xs text-muted">Click to set as custom role</p>
                            </div>
                        )}
                    </div>

                    <div className={`transition-all duration-500 ${selectedRole ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4'}`}>
                        <div className="section-label">2. Upload Resume</div>
                        <div className="resume-section">
                            <ResumeUpload onUploadComplete={handleUploadComplete} />
                        </div>
                    </div>
                </>
            )}

            {/* Review and Test steps remain visually similar but using new styles */}
            {step === 'review' && (
                <div className="review-card fade-in-up">
                    <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <span className="text-green-400">✅</span> Analysis: {readiness?.level || "Completed"}
                            </h2>
                            <p className="text-gray-400 text-sm mt-1">
                                {readiness?.summary || `Deep analysis against ${selectedRole?.name}.`}
                            </p>
                        </div>
                        <div className="text-right hidden sm:block">
                            <span className="block text-xs text-gray-400 uppercase tracking-wide">Match Confidence</span>
                            <span className="text-2xl font-bold text-yellow-400">High</span>
                        </div>
                    </div>

                    <p className="text-gray-300 mb-6 bg-yellow-500/10 p-3 rounded-lg border border-yellow-500/20 text-sm">
                        ℹ️ <strong>Insight:</strong> We found <strong className="text-white">{extractedSkills.length} matching skills</strong> in your profile, but identified <strong className="text-orange-300">{missingSkills.length} key gaps</strong> for this {selectedRole?.category} role.
                    </p>

                    <div className="skills-breakdown-grid grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        {/* Technical */}
                        <div className="skill-category-card tech-card">
                            <h3 className="category-title text-yellow-400">🛠️ Technical</h3>
                            <div className="skill-list">
                                {extractedSkills.filter(s => s.type === 'technical').map(skill => (
                                    <div key={skill.id} className="skill-badge tech-badge">{skill.name}</div>
                                ))}
                                {extractedSkills.filter(s => s.type === 'technical').length === 0 && <span className="text-xs text-gray-500">None detected</span>}
                            </div>
                        </div>

                        {/* Soft Skills */}
                        <div className="skill-category-card soft-card">
                            <h3 className="category-title text-purple-400">🤝 Soft Skills</h3>
                            <div className="skill-list">
                                {extractedSkills.filter(s => s.type === 'soft').map(skill => (
                                    <div key={skill.id} className="skill-badge soft-badge">{skill.name}</div>
                                ))}
                                {extractedSkills.filter(s => s.type === 'soft').length === 0 && <span className="text-xs text-gray-500">None detected</span>}
                            </div>
                        </div>

                        {/* Professional Skills - NEW */}
                        <div className="skill-category-card professional-card bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-4">
                            <h3 className="category-title text-emerald-400 font-bold mb-3 text-sm uppercase tracking-wide">
                                📈 Professional
                            </h3>
                            <div className="skill-list flex flex-wrap gap-2">
                                {extractedSkills.filter(s => s.type === 'professional').length > 0 ? (
                                    extractedSkills.filter(s => s.type === 'professional').map(skill => (
                                        <div key={skill.id} className="skill-badge border border-emerald-500/30 text-emerald-300 bg-emerald-500/10 px-2 py-1 rounded text-xs">
                                            {skill.name}
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-xs text-gray-500 italic">No specific professional skills found.</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Missing Skills Section - NEW */}
                    {missingSkills && missingSkills.length > 0 && (
                        <div className="missing-skills-section">
                            <h3 className="text-lg font-bold mb-4 text-orange-700 flex items-center justify-center gap-2">
                                ⚠️ Recommended Additions
                            </h3>
                            <div className="missing-grid">
                                <div className="missing-card">
                                    <h4 className="text-sm font-semibold text-gray-600 mb-2">Missing Tech</h4>
                                    <div className="skill-list justify-center">
                                        {missingSkills.filter(s => s.type === 'technical').length > 0 ? (
                                            missingSkills.filter(s => s.type === 'technical').map(skill => (
                                                <div key={skill.id} className="skill-badge missing-badge">
                                                    + {skill.name}
                                                </div>
                                            ))
                                        ) : <span className="text-xs text-gray-400">None!</span>}
                                    </div>
                                </div>
                                <div className="missing-card">
                                    <h4 className="text-sm font-semibold text-gray-600 mb-2">Missing Soft Skills</h4>
                                    <div className="skill-list justify-center">
                                        {missingSkills.filter(s => s.type === 'soft').length > 0 ? (
                                            missingSkills.filter(s => s.type === 'soft').map(skill => (
                                                <div key={skill.id} className="skill-badge missing-badge">
                                                    + {skill.name}
                                                </div>
                                            ))
                                        ) : <span className="text-xs text-gray-400">None!</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="assessment-prompt-section mt-12 pt-8 border-t border-white/10">
                        <h3 className="text-xl font-bold mb-3 text-white">
                            🚀 Verify Your Skills? (Optional)
                        </h3>
                        <p className="text-gray-400 mb-6 max-w-lg mx-auto">
                            We can generate a <strong>custom assessment</strong> based on your resume to verify if you truly know these skills. This helps identify "fake" vs "real" strengths.
                        </p>

                        <div className="flex gap-4 justify-center">
                            <Button
                                variant="secondary"
                                onClick={() => navigate('/results', { state: { results: resumeAnalysis, role: selectedRole.name, skippedAssessment: true } })}
                                disabled={loading}
                            >
                                Skip & View Roadmap
                            </Button>

                            <Button
                                onClick={startTest}
                                size="large"
                                className="shadow-lg transition-all hover:shadow-xl hover:scale-105"
                                isLoading={loading}
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <span className="animate-pulse">✨</span> Generating Questions...
                                    </span>
                                ) : (
                                    "Start Skill Assessment →"
                                )}
                            </Button>
                        </div>

                        {loading && (
                            <p className="text-sm text-center text-purple-400 mt-4 animate-pulse font-medium">
                                Gemini AI is crafting unique, deep-dive questions for your profile...
                            </p>
                        )}
                    </div>
                </div>
            )}

            {step === 'test' && (
                <div className="w-full max-w-3xl mx-auto">
                    <SkillTest
                        questions={questions}
                        onComplete={handleTestComplete}
                    />
                </div>
            )}
        </div>
    );
}
