import { useState } from 'react';
import API from '../../api/axios';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { Globe, Tag } from 'lucide-react';

export default function CreateMonitorModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await API.post('/monitors', { name, url });
      setName('');
      setUrl('');
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to create monitor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Monitor">
      {error && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            background: 'var(--color-danger-bg)',
            color: 'var(--color-danger)',
            fontSize: '13px',
            marginBottom: '16px',
            border: '1px solid rgba(255,71,87,0.2)',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input
          id="monitor-name"
          label="Monitor Name"
          icon={Tag}
          placeholder="My Website"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          id="monitor-url"
          label="URL"
          icon={Globe}
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
          <Button variant="secondary" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} style={{ flex: 1 }}>
            Create Monitor
          </Button>
        </div>
      </form>
    </Modal>
  );
}
