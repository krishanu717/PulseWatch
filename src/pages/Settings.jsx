import { useAuth } from '../context/AuthContext';
import { User, Mail, Bell, MessageCircle, Shield } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Settings</h1>
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
          Manage your account and preferences
        </p>
      </div>

      {/* Profile Section */}
      <div
        style={{
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: '14px',
          overflow: 'hidden',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <Shield size={18} color="var(--color-accent)" />
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Profile</h2>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Avatar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '24px',
              paddingBottom: '24px',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, var(--color-accent), #a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                fontWeight: 700,
                color: '#fff',
                flexShrink: 0,
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 600 }}>{user?.name || 'User'}</div>
              <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {user?.email || '—'}
              </div>
            </div>
          </div>

          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: 'var(--color-bg-input)',
                borderRadius: '10px',
                border: '1px solid var(--color-border)',
              }}
            >
              <User size={18} color="var(--color-text-muted)" />
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Name</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{user?.name || '—'}</div>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: 'var(--color-bg-input)',
                borderRadius: '10px',
                border: '1px solid var(--color-border)',
              }}
            >
              <Mail size={18} color="var(--color-text-muted)" />
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Email</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>{user?.email || '—'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Section (Placeholder) */}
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
            gap: '10px',
          }}
        >
          <Bell size={18} color="var(--color-accent)" />
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Notifications</h2>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Telegram */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              background: 'var(--color-bg-input)',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              opacity: 0.6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MessageCircle size={18} color="var(--color-text-muted)" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>Telegram Alerts</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Get notified via Telegram when monitors go down
                </div>
              </div>
            </div>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 600,
                background: 'rgba(108, 92, 231, 0.1)',
                color: 'var(--color-accent)',
              }}
            >
              Coming Soon
            </span>
          </div>

          {/* Email */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              background: 'var(--color-bg-input)',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              opacity: 0.6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Mail size={18} color="var(--color-text-muted)" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>Email Alerts</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Receive email notifications for downtime events
                </div>
              </div>
            </div>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 600,
                background: 'rgba(108, 92, 231, 0.1)',
                color: 'var(--color-accent)',
              }}
            >
              Coming Soon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
