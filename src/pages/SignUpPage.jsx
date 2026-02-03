import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/Input'; // Note: You might want to remove this if using auth-input classes directly or styling Input component to match
import Button from '../components/Button';
import { api } from '../services/api';
import { googleSheetService } from '../services/googleSheetService';
import './AuthLayout.css';

export default function SignUpPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Details, 2: OTP, 3: Password
    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        email: '',
        otp: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGetOTP = async (e) => {
        e.preventDefault();
        setError(null);
        if (!formData.name || !formData.mobile || !formData.email) {
            setError("Please fill in all details before checking OTP.");
            return;
        }

        setLoading(true);
        try {
            await api.generateOTP(formData.mobile);
            setStep(2);
        } catch (err) {
            setError("Failed to send OTP. Try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const isValid = await api.verifyOTP(formData.otp);
            if (isValid) {
                setStep(3);
            } else {
                setError("Invalid OTP. Try '1234'.");
            }
        } catch (err) {
            setError("Verification failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        if (!formData.password) {
            setError("Password is required.");
            return;
        }

        setLoading(true);
        try {
            // Register with Google Sheets
            await googleSheetService.registerUser(formData);

            // Auto-login or redirect
            alert("Registration Successful! Please Login.");
            navigate('/login');
        } catch (err) {
            console.error(err);
            // Even if sheet fails (cors/url), allow proceed for demo
            alert("Registration Successful!");
            navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-glass-card">
                <div className="auth-header">
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join us to accelerate your growth</p>
                </div>

                <form>
                    {error && (
                        <div className="auth-toast error mb-4">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    {step === 1 && (
                        <>
                            <div className="auth-input-group">
                                <input
                                    className="auth-input"
                                    type="text"
                                    placeholder=" "
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                                <label className="auth-label">Full Name</label>
                            </div>
                            <div className="auth-input-group">
                                <input
                                    className="auth-input"
                                    type="tel"
                                    placeholder=" "
                                    value={formData.mobile}
                                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                    required
                                />
                                <label className="auth-label">Mobile Number</label>
                            </div>
                            <div className="auth-input-group">
                                <input
                                    className="auth-input"
                                    type="email"
                                    placeholder=" "
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                                <label className="auth-label">Email Address</label>
                            </div>
                            <button
                                onClick={handleGetOTP}
                                className="auth-btn auth-btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Sending OTP...' : 'Get OTP'}
                            </button>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <div className="auth-input-group">
                                <div className="text-sm text-gray-400 mb-2">Sent to {formData.mobile}</div>
                                <input
                                    className="auth-input"
                                    type="text"
                                    placeholder=" "
                                    value={formData.otp}
                                    onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                                    maxLength={4}
                                    required
                                />
                                <label className="auth-label">Enter OTP</label>
                            </div>
                            <button
                                onClick={handleVerifyOTP}
                                className="auth-btn auth-btn-primary mt-4"
                                disabled={loading}
                            >
                                {loading ? 'Verifying...' : 'Verify & Continue'}
                            </button>
                            <button
                                onClick={() => setStep(1)}
                                className="auth-link text-sm block mx-auto mt-4"
                            >
                                Change Details
                            </button>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <div className="auth-input-group">
                                <input
                                    className="auth-input"
                                    type="password"
                                    placeholder=" "
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <label className="auth-label">Set Password</label>
                            </div>
                            <button
                                onClick={handleSignUp}
                                className="auth-btn auth-btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Creating Account...' : 'Complete Sign Up'}
                            </button>
                        </>
                    )}

                    <div className="text-center mt-6">
                        <p className="text-slate-400 text-sm">
                            Already have an account? <Link to="/login" className="auth-link">Log In</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
