import { useState } from 'react';
import { useAuthStore } from '../../store/auth-store';
import { userApi } from '../../api/client';
import { User, Lock, Bell, Palette, Shield, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    displayName: user?.displayName || '',
    phone: '',
  });

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userApi.updateProfile(profile);
      setUser({ ...user!, ...res.data.data });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await userApi.changePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      toast.success('Password changed');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch {
      toast.error('Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Settings</h1>
        <p className="text-surface-500 mt-1">Manage your account settings</p>
      </div>

      <div className="flex gap-6">
        <div className="w-56 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 card p-6">
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-lg">
              <h2 className="text-lg font-semibold mb-4">Profile Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name</label>
                  <input className="input" value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="label">Last Name</label>
                  <input className="input" value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Display Name</label>
                <input className="input" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                Save Changes
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
              <h2 className="text-lg font-semibold mb-4">Change Password</h2>
              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} required />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} required />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" className="input" value={password.confirmPassword} onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })} required />
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                Update Password
              </button>
            </form>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4 max-w-lg">
              <h2 className="text-lg font-semibold mb-4">Notification Preferences</h2>
              {[
                { key: 'email', label: 'Email Notifications' },
                { key: 'push', label: 'Push Notifications' },
                { key: 'sms', label: 'SMS Notifications' },
                { key: 'marketing', label: 'Marketing & Promotions' },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer">
                  <span className="text-sm font-medium">{item.label}</span>
                  <input type="checkbox" defaultChecked className="rounded border-surface-300 text-primary-600 focus:ring-primary-500" />
                </label>
              ))}
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-4 max-w-lg">
              <h2 className="text-lg font-semibold mb-4">Appearance</h2>
              <p className="text-sm text-surface-500">Use the toggle in the header to switch between light and dark mode.</p>
              <div className="flex gap-4">
                <div className="flex-1 p-6 rounded-xl bg-white border-2 border-surface-200 text-center">
                  <p className="text-sm font-medium">Light Mode</p>
                </div>
                <div className="flex-1 p-6 rounded-xl bg-surface-900 border-2 border-surface-700 text-center">
                  <p className="text-sm font-medium text-white">Dark Mode</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4 max-w-lg">
              <h2 className="text-lg font-semibold mb-4">Security</h2>
              <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-900">
                <div>
                  <p className="font-medium text-sm">Two-Factor Authentication</p>
                  <p className="text-xs text-surface-400 mt-1">Add an extra layer of security</p>
                </div>
                <button className="btn-secondary btn-sm">Enable</button>
              </div>
              <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-900">
                <p className="font-medium text-sm mb-2">Active Sessions</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm">Current session</span>
                  </div>
                  <button className="text-sm text-red-500 hover:text-red-600">Revoke</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
