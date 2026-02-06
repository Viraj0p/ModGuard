'use client';

import { useEffect, useState } from 'react';

interface Stats {
    usage: {
        today: number;
        month: number;
        total: number;
        flagged: number;
    };
    byContentType: {
        text: number;
        image: number;
        video: number;
        audio: number;
    };
    last7Days: { date: string; count: number }[];
    recentLogs: any[];
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/v1/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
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
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-description">Overview of your content moderation activity</p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{stats?.usage.today || 0}</div>
                    <div className="stat-label">Requests Today</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats?.usage.month || 0}</div>
                    <div className="stat-label">This Month</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats?.usage.total || 0}</div>
                    <div className="stat-label">Total Requests</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--error)' }}>{stats?.usage.flagged || 0}</div>
                    <div className="stat-label">Content Flagged</div>
                </div>
            </div>

            {/* Content Type Breakdown */}
            <div className="grid-2">
                <div className="card">
                    <h3 style={{ marginBottom: '24px', fontSize: '18px' }}>Usage by Content Type</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {[
                            { label: 'Text', value: stats?.byContentType.text || 0, icon: '📝', color: '#6366f1' },
                            { label: 'Images', value: stats?.byContentType.image || 0, icon: '🖼️', color: '#8b5cf6' },
                            { label: 'Video', value: stats?.byContentType.video || 0, icon: '🎬', color: '#a855f7' },
                            { label: 'Audio', value: stats?.byContentType.audio || 0, icon: '🎵', color: '#d946ef' },
                        ].map((item) => {
                            const total = (stats?.usage.total || 1);
                            const percentage = total > 0 ? (item.value / total) * 100 : 0;
                            return (
                                <div key={item.label}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {item.icon} {item.label}
                                        </span>
                                        <span style={{ fontWeight: 600 }}>{item.value}</span>
                                    </div>
                                    <div style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${percentage}%`, background: item.color, borderRadius: '4px', transition: 'width 0.3s' }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '24px', fontSize: '18px' }}>Last 7 Days</h3>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px' }}>
                        {stats?.last7Days.map((day, i) => {
                            const max = Math.max(...(stats?.last7Days.map(d => d.count) || [1]));
                            const height = max > 0 ? (day.count / max) * 100 : 0;
                            return (
                                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '100%', height: '120px', display: 'flex', alignItems: 'flex-end' }}>
                                        <div
                                            style={{
                                                width: '100%',
                                                height: `${Math.max(height, 4)}%`,
                                                background: 'var(--accent-gradient)',
                                                borderRadius: '4px 4px 0 0',
                                                transition: 'height 0.3s'
                                            }}
                                            title={`${day.count} requests`}
                                        ></div>
                                    </div>
                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                        {new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card" style={{ marginTop: '24px' }}>
                <h3 style={{ marginBottom: '24px', fontSize: '18px' }}>Recent Activity</h3>
                {(!stats?.recentLogs || stats.recentLogs.length === 0) ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                        <p>No moderation activity yet</p>
                        <p style={{ fontSize: '14px' }}>Use the Playground to test your first moderation request</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                    <th>Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentLogs.map((log: any) => (
                                    <tr key={log.id}>
                                        <td>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {log.contentType === 'text' && '📝'}
                                                {log.contentType === 'image' && '🖼️'}
                                                {log.contentType === 'video' && '🎬'}
                                                {log.contentType === 'audio' && '🎵'}
                                                {log.contentType}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge ${log.flagged ? 'badge-error' : 'badge-success'}`}>
                                                {log.flagged ? 'Flagged' : 'Clean'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge badge-${log.action === 'allow' ? 'success' : log.action === 'flag' ? 'warning' : 'error'}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-muted)' }}>
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
