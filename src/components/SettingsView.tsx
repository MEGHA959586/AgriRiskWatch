import React, { useState, useEffect } from 'react';
import {
  User,
  Bell,
  Shield,
  Database,
  Mail,
  Phone,
  MessageSquare,
  Globe,
  Key,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Settings as SettingsIcon,
  CreditCard,
  Building,
  MapPin
} from 'lucide-react';
import { cn } from '../lib/utils';

export const SettingsView = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'system'>('profile');
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile settings
  const [profile, setProfile] = useState({
    name: 'Admin User',
    email: 'admin@agririskwatch.com',
    phone: '+91 9876543210',
    organization: 'AgriRiskWatch',
    designation: 'Risk Manager',
    location: 'Mumbai, Maharashtra'
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: true,
    pushNotifications: false,
    riskThreshold: 70,
    interventionReminders: true,
    weeklyReports: true,
    systemUpdates: false,
    farmerUpdates: true
  });

  // Security settings
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: false,
    sessionTimeout: 30,
    loginNotifications: true
  });

  // System settings
  const [system, setSystem] = useState({
    language: 'en',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    theme: 'light',
    autoBackup: true,
    backupFrequency: 'daily',
    dataRetention: 365
  });

  const handleSave = async (section: string) => {
    setSaving(true);
    // Save to localStorage for demo
    const settings = { profile, notifications, security, system };
    localStorage.setItem('agririsk_settings', JSON.stringify(settings));
    // Simulate API call
    setTimeout(() => {
      setSaving(false);
      alert(`${section} settings saved successfully!`);
    }, 1500);
  };

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('agririsk_settings');
    if (saved) {
      const settings = JSON.parse(saved);
      setProfile(settings.profile || profile);
      setNotifications(settings.notifications || notifications);
      setSecurity(settings.security || security);
      setSystem(settings.system || system);
    }
  }, []);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'system', label: 'System', icon: SettingsIcon }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      {/* Header */}
      <div>
        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Settings</h2>
        <p className="text-slate-500 mt-1 font-medium">Manage your account preferences and system configuration.</p>
      </div>

      {/* Settings Tabs */}
      <div className="flex border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-3 px-6 py-4 font-semibold text-center transition-colors border-b-2",
              activeTab === tab.id
                ? "text-brand-600 border-brand-600 bg-brand-50"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            )}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Settings Content */}
      <div className="space-y-8">
        {activeTab === 'profile' && (
          <div className="space-y-8">
            {/* Profile Information */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center">
                  <User className="w-8 h-8 text-brand-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Profile Information</h3>
                  <p className="text-slate-500">Update your personal and professional details.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Organization</label>
                  <input
                    type="text"
                    value={profile.organization}
                    onChange={(e) => setProfile({...profile, organization: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Designation</label>
                  <input
                    type="text"
                    value={profile.designation}
                    onChange={(e) => setProfile({...profile, designation: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile({...profile, location: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={() => handleSave('Profile')}
                  disabled={saving}
                  className="px-8 py-3 bg-brand-600 text-white rounded-xl font-extrabold hover:bg-brand-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-8">
            {/* Notification Preferences */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Bell className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Notification Preferences</h3>
                  <p className="text-slate-500">Configure how and when you receive alerts.</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Alert Channels */}
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Alert Channels</h4>
                  <div className="space-y-4">
                    {[
                      { key: 'emailAlerts', label: 'Email Alerts', icon: Mail, description: 'Receive notifications via email' },
                      { key: 'smsAlerts', label: 'SMS Alerts', icon: MessageSquare, description: 'Receive critical alerts via SMS' },
                      { key: 'pushNotifications', label: 'Push Notifications', icon: Bell, description: 'Browser push notifications' }
                    ].map((channel) => (
                      <div key={channel.key} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-4">
                          <channel.icon className="w-6 h-6 text-slate-600" />
                          <div>
                            <h5 className="font-semibold text-slate-900">{channel.label}</h5>
                            <p className="text-sm text-slate-500">{channel.description}</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications[channel.key as keyof typeof notifications] as boolean}
                            onChange={(e) => setNotifications({...notifications, [channel.key]: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Risk Threshold */}
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Risk Threshold</h4>
                  <div className="p-4 border border-slate-200 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h5 className="font-semibold text-slate-900">Alert Threshold</h5>
                        <p className="text-sm text-slate-500">Send alerts when risk score exceeds this percentage</p>
                      </div>
                      <span className="text-2xl font-extrabold text-slate-900">{notifications.riskThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="90"
                      value={notifications.riskThreshold}
                      onChange={(e) => setNotifications({...notifications, riskThreshold: parseInt(e.target.value)})}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                      <span>50%</span>
                      <span>70%</span>
                      <span>90%</span>
                    </div>
                  </div>
                </div>

                {/* Notification Types */}
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Notification Types</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { key: 'interventionReminders', label: 'Intervention Reminders', description: 'Reminders for pending interventions' },
                      { key: 'weeklyReports', label: 'Weekly Reports', description: 'Weekly portfolio summary reports' },
                      { key: 'systemUpdates', label: 'System Updates', description: 'Platform maintenance and updates' },
                      { key: 'farmerUpdates', label: 'Farmer Updates', description: 'Updates on farmer status changes' }
                    ].map((type) => (
                      <div key={type.key} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <h5 className="font-semibold text-slate-900">{type.label}</h5>
                          <p className="text-sm text-slate-500">{type.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifications[type.key as keyof typeof notifications] as boolean}
                            onChange={(e) => setNotifications({...notifications, [type.key]: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={() => handleSave('Notification')}
                  disabled={saving}
                  className="px-8 py-3 bg-brand-600 text-white rounded-xl font-extrabold hover:bg-brand-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                  {saving ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-8">
            {/* Password Change */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
                  <Key className="w-8 h-8 text-red-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Change Password</h3>
                  <p className="text-slate-500">Update your account password for better security.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={security.currentPassword}
                      onChange={(e) => setSecurity({...security, currentPassword: e.target.value})}
                      className="w-full px-4 py-3 pr-12 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={security.newPassword}
                      onChange={(e) => setSecurity({...security, newPassword: e.target.value})}
                      className="w-full px-4 py-3 pr-12 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={security.confirmPassword}
                    onChange={(e) => setSecurity({...security, confirmPassword: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={() => handleSave('Password')}
                  disabled={saving}
                  className="px-8 py-3 bg-red-600 text-white rounded-xl font-extrabold hover:bg-red-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Key className="w-5 h-5" />}
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Shield className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Security Settings</h3>
                  <p className="text-slate-500">Additional security measures for your account.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                  <div>
                    <h5 className="font-semibold text-slate-900">Two-Factor Authentication</h5>
                    <p className="text-sm text-slate-500">Add an extra layer of security to your account</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.twoFactorEnabled}
                      onChange={(e) => setSecurity({...security, twoFactorEnabled: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                  <div>
                    <h5 className="font-semibold text-slate-900">Login Notifications</h5>
                    <p className="text-sm text-slate-500">Get notified of new login attempts</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.loginNotifications}
                      onChange={(e) => setSecurity({...security, loginNotifications: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl">
                  <h5 className="font-semibold text-slate-900 mb-2">Session Timeout</h5>
                  <p className="text-sm text-slate-500 mb-4">Automatically log out after period of inactivity</p>
                  <select
                    value={security.sessionTimeout}
                    onChange={(e) => setSecurity({...security, sessionTimeout: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={240}>4 hours</option>
                    <option value={480}>8 hours</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={() => handleSave('Security')}
                  disabled={saving}
                  className="px-8 py-3 bg-green-600 text-white rounded-xl font-extrabold hover:bg-green-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Shield className="w-5 h-5" />}
                  {saving ? 'Saving...' : 'Save Security Settings'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-8">
            {/* System Configuration */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <SettingsIcon className="w-8 h-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">System Configuration</h3>
                  <p className="text-slate-500">Configure system-wide settings and preferences.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Language</label>
                  <select
                    value={system.language}
                    onChange={(e) => setSystem({...system, language: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="te">Telugu</option>
                    <option value="ta">Tamil</option>
                    <option value="kn">Kannada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Timezone</label>
                  <select
                    value={system.timezone}
                    onChange={(e) => setSystem({...system, timezone: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="Asia/Delhi">Asia/Delhi (IST)</option>
                    <option value="Asia/Mumbai">Asia/Mumbai (IST)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Date Format</label>
                  <select
                    value={system.dateFormat}
                    onChange={(e) => setSystem({...system, dateFormat: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Currency</label>
                  <select
                    value={system.currency}
                    onChange={(e) => setSystem({...system, currency: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Theme</label>
                  <select
                    value={system.theme}
                    onChange={(e) => setSystem({...system, theme: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Data Retention (Days)</label>
                  <select
                    value={system.dataRetention}
                    onChange={(e) => setSystem({...system, dataRetention: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value={90}>90 days</option>
                    <option value={180}>180 days</option>
                    <option value={365}>1 year</option>
                    <option value={730}>2 years</option>
                    <option value={1095}>3 years</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={() => handleSave('System')}
                  disabled={saving}
                  className="px-8 py-3 bg-purple-600 text-white rounded-xl font-extrabold hover:bg-purple-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SettingsIcon className="w-5 h-5" />}
                  {saving ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </div>

            {/* Backup Settings */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <Database className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900">Backup & Recovery</h3>
                  <p className="text-slate-500">Configure automatic backups and data recovery options.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                  <div>
                    <h5 className="font-semibold text-slate-900">Automatic Backups</h5>
                    <p className="text-sm text-slate-500">Enable automatic data backups</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={system.autoBackup}
                      onChange={(e) => setSystem({...system, autoBackup: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl">
                  <h5 className="font-semibold text-slate-900 mb-2">Backup Frequency</h5>
                  <p className="text-sm text-slate-500 mb-4">How often to perform automatic backups</p>
                  <select
                    value={system.backupFrequency}
                    onChange={(e) => setSystem({...system, backupFrequency: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    disabled={!system.autoBackup}
                  >
                    <option value="hourly">Every hour</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => alert('Manual backup initiated!')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl font-extrabold hover:bg-blue-700 transition-all"
                  >
                    <Database className="w-5 h-5 inline mr-2" />
                    Backup Now
                  </button>
                  <button
                    onClick={() => alert('Data export initiated!')}
                    className="px-6 py-3 bg-green-600 text-white rounded-xl font-extrabold hover:bg-green-700 transition-all"
                  >
                    <Download className="w-5 h-5 inline mr-2" />
                    Export Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};