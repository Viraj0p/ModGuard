'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function HomePage() {
    return (
        <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at top left, rgba(99, 102, 241, 0.15) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(139, 92, 246, 0.15) 0%, transparent 50%), var(--bg-primary)' }}>
            {/* Navigation */}
            <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--accent-gradient)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                        🛡️
                    </div>
                    <span style={{ fontSize: '22px', fontWeight: 700 }}>ModGuard</span>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                    <Link href="/login" className="btn btn-secondary">Login</Link>
                    <Link href="/signup" className="btn btn-primary">Get Started Free</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section style={{ padding: '100px 40px', textAlign: 'center', maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'inline-block', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '24px', padding: '8px 20px', marginBottom: '24px', fontSize: '14px', color: 'var(--accent-primary)' }}>
                    ✨ AI-Powered Content Moderation
                </div>
                <h1 style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Keep Your Platform Safe with Intelligent Moderation
                </h1>
                <p style={{ fontSize: '20px', color: 'var(--text-secondary)', marginBottom: '40px', maxWidth: '700px', margin: '0 auto 40px' }}>
                    ModGuard uses advanced AI to detect hate speech, NSFW content, violence, spam, and more across text, images, video, and audio in real-time.
                </p>
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <Link href="/signup" className="btn btn-primary" style={{ fontSize: '16px', padding: '16px 32px' }}>
                        Start Free Trial
                    </Link>
                    <Link href="/docs" className="btn btn-secondary" style={{ fontSize: '16px', padding: '16px 32px' }}>
                        View Documentation
                    </Link>
                </div>
            </section>

            {/* Features Grid */}
            <section style={{ padding: '80px 40px', maxWidth: '1200px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '36px', fontWeight: 700, textAlign: 'center', marginBottom: '60px' }}>
                    Detect Everything, Protect Everyone
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                    {[
                        { icon: '🚫', title: 'Hate Speech', desc: 'Detect discriminatory content against any group' },
                        { icon: '🔞', title: 'NSFW Content', desc: 'Filter explicit and adult material automatically' },
                        { icon: '⚠️', title: 'Violence', desc: 'Identify violent imagery and threatening content' },
                        { icon: '🤬', title: 'Abusive Language', desc: 'Block insults, harassment, and bullying' },
                        { icon: '📧', title: 'Spam & Scams', desc: 'Stop spam, phishing, and fraudulent content' },
                        { icon: '🤥', title: 'Misinformation', desc: 'Flag false claims and misleading information' },
                    ].map((feature, i) => (
                        <div key={i} className="card" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div style={{ fontSize: '40px', marginBottom: '16px' }}>{feature.icon}</div>
                            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>{feature.title}</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Media Types */}
            <section style={{ padding: '80px 40px', background: 'var(--bg-secondary)' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '36px', fontWeight: 700, textAlign: 'center', marginBottom: '16px' }}>
                        Works With All Content Types
                    </h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '60px' }}>
                        One API to moderate all your user-generated content
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                        {[
                            { icon: '📝', title: 'Text', desc: 'Comments, posts, chats, reviews' },
                            { icon: '🖼️', title: 'Images', desc: 'Photos, avatars, uploads' },
                            { icon: '🎬', title: 'Video', desc: 'Video content frame analysis' },
                            { icon: '🎵', title: 'Audio', desc: 'Voice messages, podcasts' },
                        ].map((type, i) => (
                            <div key={i} style={{ textAlign: 'center', padding: '32px' }}>
                                <div style={{ fontSize: '48px', marginBottom: '16px' }}>{type.icon}</div>
                                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>{type.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{type.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Code Example */}
            <section style={{ padding: '80px 40px', maxWidth: '900px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '36px', fontWeight: 700, textAlign: 'center', marginBottom: '16px' }}>
                    Simple Integration
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '40px' }}>
                    Get started with just a few lines of code
                </p>
                <div className="code-block" style={{ fontSize: '14px', lineHeight: 1.8 }}>
                    <pre style={{ color: 'var(--text-secondary)' }}>
                        {`// Moderate text content
const response = await fetch('https://api.modguard.io/v1/moderate/text', {
  method: 'POST',
  headers: {
    'X-API-Key': 'your_api_key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: 'User comment to analyze...'
  })
});

const result = await response.json();
// { flagged: true, categories: { hate_speech: { detected: true, confidence: 0.95 } } }`}
                    </pre>
                </div>
            </section>

            {/* Pricing Preview */}
            <section style={{ padding: '80px 40px', background: 'var(--bg-secondary)' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '36px', fontWeight: 700, textAlign: 'center', marginBottom: '60px' }}>
                        Simple, Transparent Pricing
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                        {[
                            { name: 'Free', price: '$0', requests: '1,000', features: ['Text moderation', 'Basic dashboard', 'Community support'] },
                            { name: 'Starter', price: '$29', requests: '50,000', features: ['All content types', 'Full analytics', 'Email support', 'Custom rules'], popular: true },
                            { name: 'Pro', price: '$99', requests: '250,000', features: ['Everything in Starter', 'Priority processing', 'Webhook notifications', 'SLA guarantee'] },
                        ].map((plan, i) => (
                            <div key={i} className="card" style={{ position: 'relative', border: plan.popular ? '2px solid var(--accent-primary)' : undefined }}>
                                {plan.popular && (
                                    <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'var(--accent-gradient)', padding: '4px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                                        Most Popular
                                    </div>
                                )}
                                <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>{plan.name}</h3>
                                <div style={{ fontSize: '40px', fontWeight: 700, marginBottom: '4px' }}>{plan.price}<span style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>/mo</span></div>
                                <div style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{plan.requests} requests/month</div>
                                <ul style={{ listStyle: 'none', marginBottom: '24px' }}>
                                    {plan.features.map((f, j) => (
                                        <li key={j} style={{ padding: '8px 0', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ color: 'var(--success)' }}>✓</span> {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link href="/signup" className={plan.popular ? 'btn btn-primary' : 'btn btn-secondary'} style={{ width: '100%' }}>
                                    Get Started
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
                <p>© 2026 ModGuard. AI-Powered Content Moderation.</p>
            </footer>
        </div>
    );
}
