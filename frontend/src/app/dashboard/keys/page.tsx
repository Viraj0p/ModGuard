'use client';

import { useEffect, useState } from 'react';

interface ApiKey {
    id: string;
    key: string;
    fullKey?: string;
    name: string;
    isActive: boolean;
    usageCount: number;
    lastUsed: string | null;
    createdAt: string;
}

export default function KeysPage() {
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newKey, setNewKey] = useState('');

    useEffect(() => {
        fetchKeys();
    }, []);

    const fetchKeys = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/v1/keys', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setKeys(data.keys);
            }
        } catch (error) {
            console.error('Failed to fetch keys:', error);
        } finally {
            setLoading(false);
        }
    };

    const createKey = async () => {
        setCreating(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/v1/keys', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: newKeyName || undefined })
            });

            if (res.ok) {
                const data = await res.json();
                setNewKey(data.key.key);
                setShowModal(true);
                setNewKeyName('');
                fetchKeys();
            }
        } catch (error) {
            console.error('Failed to create key:', error);
        } finally {
            setCreating(false);
        }
    };

    const toggleKey = async (id: string, isActive: boolean) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/v1/keys/${id}`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isActive })
            });
            fetchKeys();
        } catch (error) {
            console.error('Failed to toggle key:', error);
        }
    };

    const deleteKey = async (id: string) => {
        if (!confirm('Are you sure you want to delete this API key?')) return;

        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/v1/keys/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchKeys();
        } catch (error) {
            console.error('Failed to delete key:', error);
        }
    };

    const copyKey = (key: string) => {
        navigator.clipboard.writeText(key);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh' }}>
                <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title">API Keys</h1>
                    <p className="page-description">Manage your API keys for accessing the moderation API</p>
                </div>
                <button onClick={createKey} className="btn btn-primary" disabled={creating}>
                    {creating ? <span className="spinner"></span> : '+ Create New Key'}
                </button>
            </div>

            {/* Create Key Form */}
            <div className="card" style={{ marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Quick Create</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Key name (optional)"
                        value={newKeyName}
                        onChange={(e) => setNewKeyName(e.target.value)}
                        style={{ maxWidth: '300px' }}
                    />
                    <button onClick={createKey} className="btn btn-secondary" disabled={creating}>
                        Create Key
                    </button>
                </div>
            </div>

            {/* Keys List */}
            <div className="card">
                <h3 style={{ marginBottom: '24px', fontSize: '16px' }}>Your API Keys</h3>

                {keys.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔑</div>
                        <p>No API keys yet</p>
                        <p style={{ fontSize: '14px' }}>Create your first API key to start using the moderation API</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Key</th>
                                    <th>Status</th>
                                    <th>Usage</th>
                                    <th>Last Used</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {keys.map((key) => (
                                    <tr key={key.id}>
                                        <td style={{ fontWeight: 500 }}>{key.name}</td>
                                        <td>
                                            <code style={{ color: 'var(--accent-primary)', fontSize: '13px' }}>{key.key}</code>
                                        </td>
                                        <td>
                                            <span className={`badge ${key.isActive ? 'badge-success' : 'badge-error'}`}>
                                                {key.isActive ? 'Active' : 'Disabled'}
                                            </span>
                                        </td>
                                        <td>{key.usageCount.toLocaleString()}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>
                                            {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    onClick={() => toggleKey(key.id, !key.isActive)}
                                                    className="btn btn-secondary"
                                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                                >
                                                    {key.isActive ? 'Disable' : 'Enable'}
                                                </button>
                                                <button
                                                    onClick={() => deleteKey(key.id)}
                                                    className="btn btn-danger"
                                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* New Key Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '500px', width: '90%' }}>
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
                            <h2 style={{ marginBottom: '8px' }}>API Key Created!</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Copy your key now - it won't be shown again</p>
                        </div>

                        <div className="api-key" style={{ marginBottom: '24px' }}>
                            <code style={{ wordBreak: 'break-all', flex: 1 }}>{newKey}</code>
                            <button onClick={() => copyKey(newKey)} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                                Copy
                            </button>
                        </div>

                        <button onClick={() => setShowModal(false)} className="btn btn-primary" style={{ width: '100%' }}>
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
