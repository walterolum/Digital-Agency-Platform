import { useState, useEffect } from 'react';
import { adminApi } from '../../api/client';
import { Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getSettings()
      .then((res) => setSettings(res.data.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(settings)) {
        await adminApi.updateSetting({ key, value, group: 'general' });
      }
      toast.success('Settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 size={32} className="animate-spin text-primary-500" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Platform Settings</h1>
          <p className="text-surface-500 mt-1">Configure global platform settings</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save All
        </button>
      </div>

      <div className="card p-6 space-y-6 max-w-2xl">
        <div>
          <h2 className="text-lg font-semibold mb-4">General</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Platform Name</label>
              <input className="input" value={settings.platform_name || 'Digital Agency'} onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })} />
            </div>
            <div>
              <label className="label">Support Email</label>
              <input className="input" value={settings.support_email || ''} onChange={(e) => setSettings({ ...settings, support_email: e.target.value })} />
            </div>
            <div>
              <label className="label">Maintenance Mode</label>
              <select className="input" value={settings.maintenance_mode ? 'true' : 'false'} onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.value === 'true' })}>
                <option value="false">Disabled</option>
                <option value="true">Enabled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="border-t border-surface-200 dark:border-surface-700 pt-6">
          <h2 className="text-lg font-semibold mb-4">Pricing</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Default Currency</label>
              <select className="input" value={settings.default_currency || 'USD'}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="label">Tax Rate (%)</label>
              <input type="number" className="input" value={settings.tax_rate || 0} onChange={(e) => setSettings({ ...settings, tax_rate: parseFloat(e.target.value) })} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
