import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import {
  Monitor,
  Activity,
  Clock,
  CheckCircle2,
  Plus,
  Eye,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import CreateMonitorModal from '../components/monitors/CreateMonitorModal';

const extractArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    for (const key of ['monitors', 'data', 'results', 'items']) {
      if (Array.isArray(data[key])) return data[key];
    }
  }
  return [];
};

export default function Dashboard() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  const fetchMonitors = async () => {
    try {
      const res = await API.get('/monitors');
      const rawMonitors = extractArray(res.data);

      // For each monitor, try to fetch its latest result to get status/responseTime
      const enriched = await Promise.all(
        rawMonitors.map(async (m) => {
          const id = m._id || m.id;
          try {
            const [resultsRes, analyticsRes] = await Promise.all([
              API.get(`/monitors/${id}/results`).catch(() => null),
              API.get(`/monitors/${id}/analytics`).catch(() => null),
            ]);

            const results = resultsRes ? extractArray(resultsRes.data) : [];
            const analytics = analyticsRes?.data?.data || analyticsRes?.data || {};
            const latest = results[0]; // most recent result

            return {
              ...m,
              status: latest ? (latest.isUp ? 'up' : 'down') : 'unknown',
              lastResponseTime: latest?.responseTime || 0,
              totalChecks: analytics.totalChecks || results.length || 0,
              uptime: analytics.uptime || 0,
            };
          } catch {
            return { ...m, status: 'unknown', lastResponseTime: 0, totalChecks: 0, uptime: 0 };
          }
        })
      );

      setMonitors(enriched);
    } catch (err) {
      console.error('Failed to fetch monitors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this monitor?')) return;
    setDeleting(id);
    try {
      await API.delete(`/monitors/${id}`);
      setMonitors(monitors.filter((m) => (m._id || m.id) !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
    } finally {
      setDeleting(null);
    }
  };

  // Compute stats
  const total = monitors.length;
  const upCount = monitors.filter((m) => m.status === 'up').length;
  const uptimePercent = total > 0 ? ((upCount / total) * 100).toFixed(1) : '0.0';
  const avgResponse = total > 0
    ? Math.round(monitors.reduce((sum, m) => sum + (m.lastResponseTime || 0), 0) / total)
    : 0;
  const totalChecks = monitors.reduce((sum, m) => sum + (m.totalChecks || 0), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <LoadingSpinner size={40} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Dashboard</h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Monitor your services in real-time
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={18} />
          Add Monitor
        </Button>
      </div>

      {/* Stat Cards */}
      <div
        className="stagger-children"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <StatCard icon={Monitor} label="Total Monitors" value={total} color="var(--color-accent)" />
        <StatCard icon={Activity} label="Uptime" value={`${uptimePercent}%`} color="var(--color-success)" />
        <StatCard icon={Clock} label="Avg Response Time" value={`${avgResponse}ms`} color="var(--color-warning)" />
        <StatCard icon={CheckCircle2} label="Total Checks" value={totalChecks.toLocaleString()} color="var(--color-accent)" />
      </div>

      {/* Monitors Table */}
      <div
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: '14px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Monitors</h2>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{total} total</span>
        </div>

        {monitors.length === 0 ? (
          <div
            style={{
              padding: '60px 20px',
              textAlign: 'center',
              color: 'var(--color-text-muted)',
            }}
          >
            <Monitor size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
            <p style={{ fontSize: '15px', marginBottom: '16px' }}>No monitors yet</p>
            <Button variant="secondary" onClick={() => setShowCreate(true)}>
              <Plus size={16} />
              Create your first monitor
            </Button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Name', 'URL', 'Status', 'Response Time', 'Actions'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontWeight: 500,
                        color: 'var(--color-text-muted)',
                        fontSize: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monitors.map((m) => {
                  const id = m._id || m.id;
                  return (
                    <tr
                      key={id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        transition: 'background 0.15s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg-card-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      onClick={() => navigate(`/monitors/${id}`)}
                    >
                      <td style={{ padding: '14px 16px', fontWeight: 500 }}>{m.name}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--color-text-secondary)',
                            fontSize: '13px',
                          }}
                        >
                          <ExternalLink size={12} />
                          {m.url}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <StatusBadge status={m.status} />
                      </td>
                      <td style={{ padding: '14px 16px', color: 'var(--color-text-secondary)' }}>
                        {m.lastResponseTime ? `${m.lastResponseTime}ms` : '—'}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            title="View details"
                            onClick={() => navigate(`/monitors/${id}`)}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '8px',
                              background: 'rgba(108,92,231,0.1)',
                              border: 'none',
                              color: 'var(--color-accent)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              transition: 'background 0.2s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(108,92,231,0.2)')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(108,92,231,0.1)')}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            title="Delete monitor"
                            disabled={deleting === id}
                            onClick={() => handleDelete(id)}
                            style={{
                              padding: '6px 8px',
                              borderRadius: '8px',
                              background: 'var(--color-danger-bg)',
                              border: 'none',
                              color: 'var(--color-danger)',
                              cursor: deleting === id ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              opacity: deleting === id ? 0.5 : 1,
                              transition: 'background 0.2s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,71,87,0.2)')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-danger-bg)')}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateMonitorModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={fetchMonitors}
      />
    </div>
  );
}
