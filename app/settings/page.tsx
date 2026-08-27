'use client';

import { useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { BellIcon, CheckIcon, MoonIcon, SettingsIcon, ShieldIcon, UsersIcon } from '../../components/Icons';
import { campRideFacade } from '../../services/CampRideAdminFacade';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [kycAlerts, setKycAlerts] = useState(true);
  const [compactTables, setCompactTables] = useState(false);

  useEffect(() => {
    const load = async () => {
      const profile = await campRideFacade.getCurrentAdminProfile();
      if (!profile) return;
      setEmail(profile.email);
      setName(profile.name);
    };
    load();

    setEmailAlerts(localStorage.getItem('campride-email-alerts') !== 'false');
    setKycAlerts(localStorage.getItem('campride-kyc-alerts') !== 'false');
    setCompactTables(localStorage.getItem('campride-compact-tables') === 'true');
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage('');
    try {
      await campRideFacade.updateProfileName(name);
      setMessage('Profile updated successfully. Refresh once to see the new name in the top bar.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update profile.');
    }
    setSavingProfile(false);
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setMessage('Password must contain at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    setMessage('');
    try {
      await campRideFacade.updatePassword(newPassword);
      setMessage('Password changed successfully.');
      setNewPassword('');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not change password.');
    }
    setSavingPassword(false);
  };

  const setPreference = (key: string, value: boolean, setter: (value: boolean) => void) => {
    setter(value);
    localStorage.setItem(key, String(value));
  };

  return (
    <AdminShell>
      <section className="page-heading-row">
        <div><span className="eyebrow">Configuration</span><h1>Settings</h1><p>Manage your admin profile, security, and portal preferences.</p></div>
      </section>

      {message && <div className="settings-message"><CheckIcon size={17}/><span>{message}</span></div>}

      <div className="settings-grid">
        <article className="panel settings-card">
          <div className="settings-card-heading"><span className="settings-card-icon blue"><UsersIcon size={21}/></span><div><h2>Admin Profile</h2><p>Update the name shown across the portal.</p></div></div>
          <form className="settings-form" onSubmit={saveProfile}>
            <label><span>Display name</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Admin User" required /></label>
            <label><span>Email address</span><input value={email} disabled /><small>Email is managed by Supabase Authentication.</small></label>
            <button className="settings-primary" disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save profile'}</button>
          </form>
        </article>

        <article className="panel settings-card">
          <div className="settings-card-heading"><span className="settings-card-icon green"><ShieldIcon size={21}/></span><div><h2>Security</h2><p>Change the password for the signed-in admin.</p></div></div>
          <form className="settings-form" onSubmit={updatePassword}>
            <label><span>New password</span><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters" /></label>
            <div className="security-note"><ShieldIcon size={17}/><span>Your password is updated securely through Supabase Auth.</span></div>
            <button className="settings-primary green-button" disabled={savingPassword || !newPassword}>{savingPassword ? 'Updating...' : 'Update password'}</button>
          </form>
        </article>

        <article className="panel settings-card wide-card">
          <div className="settings-card-heading"><span className="settings-card-icon violet"><SettingsIcon size={21}/></span><div><h2>Portal Preferences</h2><p>Personalize how your admin workspace behaves.</p></div></div>
          <div className="preference-list">
            <div className="preference-row"><div className="preference-copy"><span className="preference-icon"><BellIcon size={18}/></span><div><strong>Email alerts</strong><span>Receive important operational alerts.</span></div></div><button className={`settings-toggle ${emailAlerts ? 'on' : ''}`} onClick={() => setPreference('campride-email-alerts', !emailAlerts, setEmailAlerts)}><span /></button></div>
            <div className="preference-row"><div className="preference-copy"><span className="preference-icon"><ShieldIcon size={18}/></span><div><strong>KYC notifications</strong><span>Highlight pending driver verification tasks.</span></div></div><button className={`settings-toggle ${kycAlerts ? 'on' : ''}`} onClick={() => setPreference('campride-kyc-alerts', !kycAlerts, setKycAlerts)}><span /></button></div>
            <div className="preference-row"><div className="preference-copy"><span className="preference-icon"><MoonIcon size={18}/></span><div><strong>Compact tables</strong><span>Store a compact-table preference for future table views.</span></div></div><button className={`settings-toggle ${compactTables ? 'on' : ''}`} onClick={() => setPreference('campride-compact-tables', !compactTables, setCompactTables)}><span /></button></div>
          </div>
        </article>
      </div>
    </AdminShell>
  );
}
