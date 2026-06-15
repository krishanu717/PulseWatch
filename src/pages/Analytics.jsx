import { useState, useEffect } from 'react';
import API from '../api/axios';
import {
  Activity,
  Clock,
  CheckCircle2,
  XCircle,
  BarChart3,
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: '10px',
          padding: '10px 14px',
          fontSize: '13px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}
      >
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: {p.value}{p.name.includes('Time') ? 'ms' : p.name.includes('Uptime') ? '%' : ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const [monitors, setMonitors] = useState([]);
  const [selectedMonitor, setSelectedMonitor] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const extractArray = (data) => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      for (const key of ['monitors', 'data', 'results', 'items']) {
        if (Array.isArray(data[key])) return data[key];
      }
    }
    return [];
  };

  useEffect(() => {
    const fetchMonitors = async () => {
      try {
        const res = await API.get('/monitors');
        const data = extractArray(res.data);
        setMonitors(data);
        if (data.length > 0) {
          const firstId = data[0]._id || data[0].id;
          setSelectedMonitor(firstId);
        }
      } catch (err) {
        console.error('Failed to fetch monitors:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMonitors();
  }, []);

  useEffect(() => {
    if (!selectedMonitor) return;
    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);
      try {
        const res = await API.get(`/monitors/${selectedMonitor}/analytics`);
        setAnalytics(res.data.data || res.data.analytics || res.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
        setAnalytics(null);
      } finally {
        setAnalyticsLoading(false);
      }
    };
    fetchAnalytics();
  }, [selectedMonitor]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <LoadingSpinner size={40} />
      </div>
    );
  }

  const uptimePercent = analytics?.uptimePercentage ?? analytics?.uptime ?? 0;
  const avgResponse = analytics?.avgResponseTime ?? analytics?.averageResponseTime ?? 0;
  const successChecks = analytics?.successfulChecks ?? analytics?.totalUp ?? 0;
  const failedChecks = analytics?.failedChecks ?? analytics?.totalDown ?? 0;

  // Prepare chart data
  const responseTimeData = (analytics?.responseTimeTrend || analytics?.responseTimes || []).map((d, i) => ({
    time: d.time || d.date || d.timestamp ? new Date(d.time || d.date || d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `#${i + 1}`,
    'Response Time': d.responseTime || d.value || d.latency || 0,
  }));

  const uptimeTrendData = (analytics?.uptimeTrend || analytics?.uptimeHistory || []).map((d, i) => ({
    time: d.time || d.date || d.timestamp ? new Date(d.time || d.date || d.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `#${i + 1}`,
    'Uptime': d.uptime || d.value || d.percentage || 0,
  }));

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
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Analytics</h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Performance insights for your monitors
          </p>
        </div>

        {/* Monitor Selector */}
        <select
          value={selectedMonitor}
          onChange={(e) => setSelectedMonitor(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            background: 'var(--color-bg-input)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
            fontSize: '14px',
            fontFamily: 'inherit',
            cursor: 'pointer',
            outline: 'none',
            minWidth: '200px',
          }}
        >
          {monitors.map((m) => (
            <option key={m._id || m.id} value={m._id || m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {analyticsLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <LoadingSpinner size={36} />
        </div>
      ) : monitors.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px',
            color: 'var(--color-text-muted)',
            background: 'var(--color-bg-card)',
            borderRadius: '14px',
            border: '1px solid var(--color-border)',
          }}
        >
          <BarChart3 size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
          <p>Create monitors to see analytics</p>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div
            className="stagger-children"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '28px',
            }}
          >
            <StatCard
              icon={Activity}
              label="Uptime"
              value={`${Number(uptimePercent).toFixed(1)}%`}
              color="var(--color-success)"
            />
            <StatCard
              icon={Clock}
              label="Avg Response Time"
              value={`${Math.round(avgResponse)}ms`}
              color="var(--color-warning)"
            />
            <StatCard
              icon={CheckCircle2}
              label="Successful Checks"
              value={successChecks.toLocaleString()}
              color="var(--color-success)"
            />
            <StatCard
              icon={XCircle}
              label="Failed Checks"
              value={failedChecks.toLocaleString()}
              color="var(--color-danger)"
            />
          </div>

          {/* Charts */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
              gap: '16px',
            }}
          >
            {/* Response Time Chart */}
            <div
              style={{
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '14px',
                padding: '20px',
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Response Time Trend</h3>
              {responseTimeData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={responseTimeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis
                      dataKey="time"
                      stroke="var(--color-text-muted)"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--color-text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="Response Time"
                      stroke="var(--color-accent)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: 'var(--color-accent)' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                  No data available
                </div>
              )}
            </div>

            {/* Uptime Trend Chart */}
            <div
              style={{
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '14px',
                padding: '20px',
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Uptime Trend</h3>
              {uptimeTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={uptimeTrendData}>
                    <defs>
                      <linearGradient id="uptimeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis
                      dataKey="time"
                      stroke="var(--color-text-muted)"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--color-text-muted)"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 100]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="Uptime"
                      stroke="var(--color-success)"
                      strokeWidth={2}
                      fill="url(#uptimeGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                  No data available
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
