'use client';

import { useEffect, useState } from 'react';

interface Log {
    id: string;
    contentType: string;
    flagged: boolean;
    action: string;
    categories: any;
    processingMs: number;
    createdAt: string;
}

export default function LogsPage() {
    const [logs, setLogs] = useState<Log[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filter, setFilter] = useState({ type: '', flagged: '' });

    useEffect(() => {
        fetchLogs();
    }, [page, filter]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '20',
                ...(filter.type && { type: filter.type }),
                ...(filter.flagged && { flagged: filter.flagged })
            });

            const res = await fetch(`/api/v1/stats/logs?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs);
                setTotalPages(data.pagination.pages);
            }
        } catch (error) {
            console.error('Failed to fetch logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const getContentIcon = (type: string) => {
        switch (type) {
            case 'text': return '📝';
            case 'image': return '🖼️';
            case 'video': return '🎬';
            case 'audio': return '🎵';
            default: return '📄';
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">📋 Moderation Logs</h1>
                <p className="page-description">View history of all content moderation requests</p>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ minWidth: '150px' }}>
                        <label className="form-label">Content Type</label>
                        <select
                            className="input"
                            value={filter.type}
                            onChange={(e) => { setFilter({ ...filter, type: e.target.value }); setPage(1); }}
                        >
                            <option value="">All Types</option>
                            <option value="text">Text</option>
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                            <option value="audio">Audio</option>
                        </select>
                    </div>
                    <div style={{ minWidth: '150px' }}>
                        <label className="form-label">Status</label>
                        <select
                            className="input"
                            value={filter.flagged}
                            onChange={(e) => { setFilter({ ...filter, flagged: e.target.value }); setPage(1); }}
                        >
                            <option value="">All Status</option>
                            <option value="true">Flagged Only</option>
                            <option value="false">Clean Only</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Logs Table */}
            <div className="card">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px' }}>
                        <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto' }}></div>
                    </div>
                ) : logs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                        <p>No moderation logs found</p>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                        <th>Categories Detected</th>
                                        <th>Processing Time</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log) => {
                                        const detectedCategories = Object.entries(log.categories || {})
                                            .filter(([_, v]: [string, any]) => v.detected)
                                            .map(([k]) => k.replace(/_/g, ' '));

                                        return (
                                            <tr key={log.id}>
                                                <td>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        {getContentIcon(log.contentType)}
                                                        <span style={{ textTransform: 'capitalize' }}>{log.contentType}</span>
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
                                                <td>
                                                    {detectedCategories.length > 0 ? (
                                                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                                            {detectedCategories.map((cat) => (
                                                                <span key={cat} className="badge badge-warning" style={{ fontSize: '11px', padding: '2px 8px' }}>
                                                                    {cat}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: 'var(--text-muted)' }}>None</span>
                                                    )}
                                                </td>
                                                <td style={{ color: 'var(--text-secondary)' }}>{log.processingMs}ms</td>
                                                <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                                                    {new Date(log.createdAt).toLocaleString()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                >
                                    Previous
                                </button>
                                <span style={{ display: 'flex', alignItems: 'center', padding: '0 16px', color: 'var(--text-secondary)' }}>
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
