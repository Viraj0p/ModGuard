'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showApiKey, setShowApiKey] = useState(false);
    const [apiKey, setApiKey] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/v1/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Signup failed');
            }

            // Store token
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            // Show API key
            setApiKey(data.apiKey);
            setShowApiKey(true);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const copyApiKey = () => {
        navigator.clipboard.writeText(apiKey);
    };

    if (showApiKey) {
        return (
            <div className="auth-container">
                <div className="auth-card animate-fade-in" style={{ maxWidth: '500px' }}>
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🎉</div>
                        <h1 className="auth-title">Welcome to ModGuard!</h1>
                        <p className="auth-subtitle">Your account has been created successfully</p>
                    </div>

                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--border-radius)', padding: '20px', marginBottom: '24px' }}>
                        <p style={{ color: 'var(--success)', fontWeight: 600, marginBottom: '12px' }}>
                            ⚠️ Save your API key - it won't be shown again!
                        </p>
                        <div className="api-key">
                            <code style={{ wordBreak: 'break-all' }}>{apiKey}</code>
                            <button onClick={copyApiKey} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                                Copy
                            </button>
                        </div>
                    </div>

                    <Link href="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>
                        Go to Dashboard →
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card animate-fade-in">
                <div className="auth-logo">
                    <div className="auth-logo-icon">🛡️</div>
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Start moderating content in minutes</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--border-radius)', padding: '12px 16px', marginBottom: '20px', color: 'var(--error)', fontSize: '14px' }}>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Name</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="Your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="Min 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginBottom: '20px' }}
                        disabled={loading}
                    >
                        {loading ? <span className="spinner"></span> : 'Create Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    Already have an account?{' '}
                    <Link href="/login" style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}>
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
