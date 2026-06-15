import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import {
  ArrowLeft,
  Globe,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function MonitorDetails() {
  const { id } = useParams();
  const [monitor, setMonitor] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const extractArray = (data) => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      for (const key of ['data', 'results', 'monitors', 'items']) {
        if (Array.isArray(data[key])) return data[key];
      }
    }
    return [];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [monRes, resultRes] = await Promise.all([
          API.get(`/monitors/${id}`),
          API.get(`/monitors/${id}/results`).catch(() => ({ data: [] })),
        ]);
        const monitorData = monRes.data.data || monRes.data.monitor || monRes.data;
        const resultsData = extractArray(resultRes.data);

        // Derive status from latest result since monitor object doesn't have status
        const latest = resultsData[0];
        if (latest && !monitorData.status) {
          monitorData.status = latest.isUp ? 'up' : 'down';
        }

        setMonitor(monitorData);
        setResults(resultsData);
      } catch (err) {
        console.error('Failed to fetch monitor:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <LoadingSpinner size={40} />
      </div>
    );
  }

  if (!monitor) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-text-muted)' }}>
        <p style={{ fontSize: '16px' }}>Monitor not found</p>
        <Link to="/" style={{ color: 'var(--color-accent)', marginTop: '12px', display: 'inline-block' }}>
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Back button */}
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--color-text-secondary)',
          textDecoration: 'none',
          fontSize: '14px',
          marginBottom: '20px',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-text-primary)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>{monitor.name}</h1>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginTop: '8px',
              flexWrap: 'wrap',
            }}
          >
            <StatusBadge status={monitor.status || (monitor.isUp ? 'up' : 'down')} />
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Globe size={18} color="var(--color-accent)" />
          <div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>URL</div>
            <div style={{ fontSize: '14px', fontWeight: 500, wordBreak: 'break-all' }}>{monitor.url}</div>
          </div>
        </div>
        <div
          style={{
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Clock size={18} color="var(--color-warning)" />
          <div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Last Checked</div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>
              {monitor.lastChecked
                ? new Date(monitor.lastChecked).toLocaleString()
                : monitor.updatedAt
                ? new Date(monitor.updatedAt).toLocaleString()
                : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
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
          }}
        >
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Recent Results</h2>
        </div>

        {results.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No check results yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Time', 'Status Code', 'Response Time', 'Is Up'].map((h) => (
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
                {results.map((r, idx) => (
                  <tr
                    key={r._id || idx}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg-card-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>
                      {r.checkedAt || r.timestamp
                        ? new Date(r.checkedAt || r.timestamp).toLocaleString()
                        : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '13px',
                          fontWeight: 600,
                          background:
                            r.statusCode >= 200 && r.statusCode < 300
                              ? 'var(--color-success-bg)'
                              : 'var(--color-danger-bg)',
                          color:
                            r.statusCode >= 200 && r.statusCode < 300
                              ? 'var(--color-success)'
                              : 'var(--color-danger)',
                        }}
                      >
                        {r.statusCode || '—'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>
                      {r.responseTime || r.latency || '—'}ms
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {r.isUp || r.status === 'up' ? (
                        <CheckCircle size={18} color="var(--color-success)" />
                      ) : (
                        <XCircle size={18} color="var(--color-danger)" />
                      )}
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
