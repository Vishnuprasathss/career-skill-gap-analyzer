import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import './AuthLayout.css';

export default function LoginPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setNotification(null);

        try {
            await api.login(formData.email, formData.password);
            navigate('/analyze');
        } catch (err) {
            setNotification({ msg: 'Invalid credentials. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-glass-card">
                <div className="auth-header">
                    <div className="auth-logo">👋</div>
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-subtitle">Sign in to continue your career journey.</p>
                </div>

                {/* Notification Area */}
                {notification && (
                    <div className={`auth-toast ${notification.type === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' : ''}`}>
                        {notification.type === 'error' ? '⚠️' : '✅'} {notification.msg}
                    </div>
                )}

                <form className="auth-form-content" onSubmit={handleSubmit}>
                    <div className="auth-input-group">
                        <input
                            className="auth-input"
                            type="email"
                            placeholder=" "
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                        <label className="auth-label">Email Address</label>
                    </div>

                    <div className="auth-input-group">
                        <input
                            className="auth-input"
                            type="password"
                            placeholder=" "
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                        <label className="auth-label">Password</label>
                    </div>

                    <button className="auth-btn auth-btn-primary" type="submit" disabled={loading}>
                        {loading ? 'Signing In...' : 'Sign In →'}
                    </button>

                    <div className="text-center mt-6">
                        <p className="text-slate-400 text-sm">
                            Don't have an account? <Link to="/signup" className="text-blue-400 font-bold hover:text-blue-300 no-underline">Create Account</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
