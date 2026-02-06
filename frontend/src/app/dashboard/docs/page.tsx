'use client';

import { useState } from 'react';

export default function DocsPage() {
    const [activeTab, setActiveTab] = useState('quickstart');

    const tabs = [
        { id: 'quickstart', label: 'Quick Start' },
        { id: 'text', label: 'Text Moderation' },
        { id: 'image', label: 'Image Moderation' },
        { id: 'video', label: 'Video Moderation' },
        { id: 'audio', label: 'Audio Moderation' },
    ];

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">📚 API Documentation</h1>
                <p className="page-description">Learn how to integrate ModGuard into your application</p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab(tab.id)}
                        style={{ padding: '10px 20px' }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Quick Start */}
            {activeTab === 'quickstart' && (
                <div className="card">
                    <h2 style={{ marginBottom: '16px' }}>Getting Started</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        ModGuard provides a simple REST API for content moderation. Here's how to get started in 3 steps:
                    </p>

                    <div style={{ marginBottom: '32px' }}>
                        <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ background: 'var(--accent-gradient)', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>1</span>
                            Get Your API Key
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginLeft: '40px' }}>
                            Go to the API Keys page and create a new key. Keep it safe!
                        </p>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ background: 'var(--accent-gradient)', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>2</span>
                            Make Your First Request
                        </h3>
                        <pre className="code-block" style={{ marginLeft: '40px' }}>
                            {`curl -X POST https://your-api-url/api/v1/moderate/text \\
  -H "X-API-Key: your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"text": "Content to moderate"}'`}
                        </pre>
                    </div>

                    <div>
                        <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ background: 'var(--accent-gradient)', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>3</span>
                            Handle the Response
                        </h3>
                        <pre className="code-block" style={{ marginLeft: '40px' }}>
                            {`{
  "id": "mod_abc123",
  "flagged": false,
  "categories": {
    "hate_speech": { "detected": false, "confidence": 0.01 },
    "nsfw": { "detected": false, "confidence": 0.02 },
    "violence": { "detected": false, "confidence": 0.01 }
  },
  "action": "allow",
  "summary": "Content appears safe."
}`}
                        </pre>
                    </div>
                </div>
            )}

            {/* Text Moderation */}
            {activeTab === 'text' && (
                <div className="card">
                    <h2 style={{ marginBottom: '8px' }}>Text Moderation</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        Analyze text content for harmful material including comments, posts, and chat messages.
                    </p>

                    <h3 style={{ marginBottom: '12px' }}>Endpoint</h3>
                    <code className="code-block" style={{ display: 'block', marginBottom: '24px' }}>
                        POST /api/v1/moderate/text
                    </code>

                    <h3 style={{ marginBottom: '12px' }}>Request Body</h3>
                    <pre className="code-block" style={{ marginBottom: '24px' }}>
                        {`{
  "text": "The text content to moderate (required, max 50,000 chars)"
}`}
                    </pre>

                    <h3 style={{ marginBottom: '12px' }}>Example cURL</h3>
                    <pre className="code-block" style={{ marginBottom: '24px' }}>
                        {`curl -X POST http://localhost:3001/api/v1/moderate/text \\
  -H "X-API-Key: mg_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"text": "This is a sample comment to check"}'`}
                    </pre>

                    <h3 style={{ marginBottom: '12px' }}>JavaScript Example</h3>
                    <pre className="code-block">
                        {`const response = await fetch('/api/v1/moderate/text', {
  method: 'POST',
  headers: {
    'X-API-Key': 'mg_your_api_key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ text: 'User comment here' })
});

const result = await response.json();

if (result.flagged) {
  // Block or review the content
  console.log('Content flagged:', result.action);
} else {
  // Allow the content
  console.log('Content is safe');
}`}
                    </pre>
                </div>
            )}

            {/* Image Moderation */}
            {activeTab === 'image' && (
                <div className="card">
                    <h2 style={{ marginBottom: '8px' }}>Image Moderation</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        Analyze images for NSFW content, violence, hate symbols, and more.
                    </p>

                    <h3 style={{ marginBottom: '12px' }}>Endpoint</h3>
                    <code className="code-block" style={{ display: 'block', marginBottom: '24px' }}>
                        POST /api/v1/moderate/image
                    </code>

                    <h3 style={{ marginBottom: '12px' }}>Request Body</h3>
                    <pre className="code-block" style={{ marginBottom: '24px' }}>
                        {`{
  // Option 1: URL
  "url": "https://example.com/image.jpg",
  
  // Option 2: Base64
  "image": "base64_encoded_image_data",
  "mimeType": "image/jpeg"  // optional, defaults to image/jpeg
}`}
                    </pre>

                    <h3 style={{ marginBottom: '12px' }}>JavaScript Example</h3>
                    <pre className="code-block">
                        {`// Using image URL
const response = await fetch('/api/v1/moderate/image', {
  method: 'POST',
  headers: {
    'X-API-Key': 'mg_your_api_key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ 
    url: 'https://example.com/user-upload.jpg' 
  })
});

const result = await response.json();

if (result.categories.nsfw.detected) {
  console.log('NSFW content detected!');
}`}
                    </pre>
                </div>
            )}

            {/* Video Moderation */}
            {activeTab === 'video' && (
                <div className="card">
                    <h2 style={{ marginBottom: '8px' }}>Video Moderation</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        Analyze video content by extracting and analyzing key frames.
                    </p>

                    <h3 style={{ marginBottom: '12px' }}>Endpoint</h3>
                    <code className="code-block" style={{ display: 'block', marginBottom: '24px' }}>
                        POST /api/v1/moderate/video
                    </code>

                    <h3 style={{ marginBottom: '12px' }}>Request Body</h3>
                    <pre className="code-block" style={{ marginBottom: '24px' }}>
                        {`{
  "frames": [
    { "data": "base64_frame_1", "mimeType": "image/jpeg" },
    { "data": "base64_frame_2", "mimeType": "image/jpeg" }
    // ... up to 10 frames
  ]
}`}
                    </pre>

                    <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: 'var(--border-radius)', padding: '16px', marginBottom: '24px' }}>
                        <strong style={{ color: 'var(--info)' }}>💡 Tip:</strong>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', marginBottom: 0 }}>
                            For best results, extract frames at regular intervals (e.g., every 5 seconds) and send 5-10 key frames for analysis.
                        </p>
                    </div>
                </div>
            )}

            {/* Audio Moderation */}
            {activeTab === 'audio' && (
                <div className="card">
                    <h2 style={{ marginBottom: '8px' }}>Audio Moderation</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        Moderate audio content by analyzing transcripts.
                    </p>

                    <h3 style={{ marginBottom: '12px' }}>Endpoint</h3>
                    <code className="code-block" style={{ display: 'block', marginBottom: '24px' }}>
                        POST /api/v1/moderate/audio
                    </code>

                    <h3 style={{ marginBottom: '12px' }}>Request Body</h3>
                    <pre className="code-block" style={{ marginBottom: '24px' }}>
                        {`{
  "transcript": "The transcribed text from your audio file"
}`}
                    </pre>

                    <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--border-radius)', padding: '16px' }}>
                        <strong style={{ color: 'var(--warning)' }}>⚠️ Note:</strong>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', marginBottom: 0 }}>
                            You need to transcribe your audio using a speech-to-text service (like Google Speech-to-Text or Whisper) before sending to ModGuard.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
