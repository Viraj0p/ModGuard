'use client';

import { useState, useEffect } from 'react';

export default function PlaygroundPage() {
    const [contentType, setContentType] = useState<'text' | 'image'>('text');
    const [textInput, setTextInput] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        // Try to get user's first API key
        const fetchFirstKey = async () => {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/v1/keys', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                if (data.keys && data.keys.length > 0) {
                    // We only have masked keys, user needs to enter full key
                }
            }
        };
        fetchFirstKey();
    }, []);

    const runModeration = async () => {
        if (!apiKey) {
            alert('Please enter your API key');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            let endpoint = '';
            let body: any = {};

            if (contentType === 'text') {
                endpoint = '/api/v1/moderate/text';
                body = { text: textInput };
            } else {
                endpoint = '/api/v1/moderate/image';
                body = { url: imageUrl };
            }

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'X-API-Key': apiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            const data = await res.json();
            setResult(data);
        } catch (error) {
            setResult({ error: 'Request failed' });
        } finally {
            setLoading(false);
        }
    };

    const getCategoryColor = (detected: boolean, confidence: number) => {
        if (!detected) return 'var(--success)';
        if (confidence > 0.7) return 'var(--error)';
        if (confidence > 0.4) return 'var(--warning)';
        return 'var(--info)';
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">🧪 Playground</h1>
                <p className="page-description">Test the moderation API in real-time</p>
            </div>

            <div className="grid-2">
                {/* Input Panel */}
                <div className="card">
                    <h3 style={{ marginBottom: '24px', fontSize: '16px' }}>Input</h3>

                    {/* API Key */}
                    <div className="form-group">
                        <label className="form-label">API Key</label>
                        <input
                            type="password"
                            className="input"
                            placeholder="Enter your API key (mg_...)"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                        />
                    </div>

                    {/* Content Type Toggle */}
                    <div className="form-group">
                        <label className="form-label">Content Type</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className={`btn ${contentType === 'text' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setContentType('text')}
                            >
                                📝 Text
                            </button>
                            <button
                                className={`btn ${contentType === 'image' ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setContentType('image')}
                            >
                                🖼️ Image
                            </button>
                        </div>
                    </div>

                    {/* Text Input */}
                    {contentType === 'text' && (
                        <div className="form-group">
                            <label className="form-label">Text Content</label>
                            <textarea
                                className="input"
                                placeholder="Enter text to moderate..."
                                value={textInput}
                                onChange={(e) => setTextInput(e.target.value)}
                                rows={6}
                                style={{ resize: 'vertical' }}
                            />
                        </div>
                    )}

                    {/* Image Input */}
                    {contentType === 'image' && (
                        <div className="form-group">
                            <label className="form-label">Image URL</label>
                            <input
                                type="url"
                                className="input"
                                placeholder="https://example.com/image.jpg"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                            />
                            {imageUrl && (
                                <div style={{ marginTop: '12px', borderRadius: 'var(--border-radius)', overflow: 'hidden', maxHeight: '200px' }}>
                                    <img src={imageUrl} alt="Preview" style={{ width: '100%', height: 'auto', objectFit: 'cover' }} />
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        onClick={runModeration}
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? <span className="spinner"></span> : '🔍 Run Moderation'}
                    </button>
                </div>

                {/* Result Panel */}
                <div className="card">
                    <h3 style={{ marginBottom: '24px', fontSize: '16px' }}>Result</h3>

                    {!result && !loading && (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                            <p>Run a moderation request to see results</p>
                        </div>
                    )}

                    {loading && (
                        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                            <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px' }}></div>
                            <p style={{ color: 'var(--text-secondary)' }}>Analyzing content...</p>
                        </div>
                    )}

                    {result && !loading && (
                        <div>
                            {/* Status Banner */}
                            <div style={{
                                background: result.flagged ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                                border: `1px solid ${result.flagged ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
                                borderRadius: 'var(--border-radius)',
                                padding: '16px',
                                marginBottom: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px'
                            }}>
                                <span style={{ fontSize: '24px' }}>{result.flagged ? '⚠️' : '✅'}</span>
                                <div>
                                    <div style={{ fontWeight: 600, color: result.flagged ? 'var(--error)' : 'var(--success)' }}>
                                        {result.flagged ? 'Content Flagged' : 'Content Safe'}
                                    </div>
                                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                        Action: <span style={{ textTransform: 'uppercase' }}>{result.action}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Categories */}
                            {result.categories && (
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ marginBottom: '12px', fontSize: '14px', color: 'var(--text-secondary)' }}>Categories</h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {Object.entries(result.categories).map(([key, value]: [string, any]) => (
                                            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                        <span style={{ fontSize: '13px', textTransform: 'capitalize' }}>
                                                            {key.replace(/_/g, ' ')}
                                                        </span>
                                                        <span style={{
                                                            fontSize: '12px',
                                                            fontWeight: 600,
                                                            color: getCategoryColor(value.detected, value.confidence)
                                                        }}>
                                                            {value.detected ? `${(value.confidence * 100).toFixed(0)}%` : 'Safe'}
                                                        </span>
                                                    </div>
                                                    <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px', overflow: 'hidden' }}>
                                                        <div style={{
                                                            height: '100%',
                                                            width: `${value.confidence * 100}%`,
                                                            background: getCategoryColor(value.detected, value.confidence),
                                                            borderRadius: '2px'
                                                        }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Summary */}
                            {result.summary && (
                                <div style={{ marginBottom: '20px' }}>
                                    <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Summary</h4>
                                    <p style={{ fontSize: '14px', lineHeight: 1.6 }}>{result.summary}</p>
                                </div>
                            )}

                            {/* Raw Response */}
                            <details style={{ marginTop: '20px' }}>
                                <summary style={{ cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '14px' }}>
                                    View raw response
                                </summary>
                                <pre className="code-block" style={{ marginTop: '12px', fontSize: '12px', maxHeight: '200px', overflow: 'auto' }}>
                                    {JSON.stringify(result, null, 2)}
                                </pre>
                            </details>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
