'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { CheckIcon, MessageIcon, XIcon } from '../../components/Icons';
import { campRideFacade } from '../../services/CampRideAdminFacade';

type Profile = { id: string; name: string; email: string; role: string };
type Complaint = {
  id: number;
  user_id: string | null;
  title: string;
  description: string;
  status: 'pending' | 'resolved';
  created_at: string;
};

const emptyForm = { user_id: '', title: '', description: '', status: 'pending' as Complaint['status'] };

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');

  const profileMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);

  async function loadData() {
    setLoading(true);
    try {
      const [complaintData, profileData] = await campRideFacade.getComplaintsAndProfiles();
      setComplaints(complaintData as Complaint[]);
      setProfiles(profileData as Profile[]);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not load data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function addComplaint(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    if (!form.user_id || !form.title.trim() || !form.description.trim()) {
      setMessage('Please fill in all complaint fields.');
      return;
    }
    setSaving(true);
    try {
      await campRideFacade.createComplaint({
        user_id: form.user_id,
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
      });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not add complaint.');
      setSaving(false);
      return;
    }
    setSaving(false);
    setMessage('Complaint added successfully.');
    setForm(emptyForm);
    setShowForm(false);
    loadData();
  }

  async function changeStatus(id: number, status: Complaint['status']) {
    try {
      await campRideFacade.updateComplaintStatus(id, status);
      loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update complaint.');
    }
  }

  const pending = complaints.filter((c) => c.status === 'pending').length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;

  return (
    <AdminShell>
      <section className="page-heading-row">
        <div><span className="eyebrow">Support</span><h1>Complaints</h1><p>Add, review and resolve passenger or driver complaints.</p></div>
        <button className="primary-action amber-action" onClick={() => setShowForm((v) => !v)}>{showForm ? <XIcon size={15}/> : <MessageIcon size={15}/>} {showForm ? 'Close Form' : 'Add Complaint'}</button>
      </section>

      <section className="ops-summary-grid">
        <article className="panel ops-summary-card"><span>Total Complaints</span><strong>{complaints.length}</strong><small>All support records</small></article>
        <article className="panel ops-summary-card amber"><span>Pending</span><strong>{pending}</strong><small>Waiting for admin action</small></article>
        <article className="panel ops-summary-card green"><span>Resolved</span><strong>{resolved}</strong><small>Cases already closed</small></article>
      </section>

      {message && <div className="ops-message">{message}</div>}

      {showForm && (
        <section className="panel ops-form-panel">
          <div className="panel-title-row"><div><span className="panel-kicker">New Ticket</span><h2>Add Complaint</h2></div></div>
          <form className="ops-form-grid" onSubmit={addComplaint}>
            <label><span>User</span><select value={form.user_id} onChange={(e) => setForm({ ...form, user_id: e.target.value })} required><option value="">Select passenger or driver</option>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.role}) — {p.email}</option>)}</select></label>
            <label><span>Status</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Complaint['status'] })}><option value="pending">Pending</option><option value="resolved">Resolved</option></select></label>
            <label className="full-field"><span>Complaint Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Fare issue" required /></label>
            <label className="full-field"><span>Description</span><textarea rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the complaint in detail..." required /></label>
            <div className="ops-form-actions"><button type="submit" className="settings-primary green-button" disabled={saving}><CheckIcon size={14}/> {saving ? 'Saving...' : 'Save Complaint'}</button></div>
          </form>
          {profiles.length === 0 && <p className="ops-hint">Add at least one passenger or driver profile before creating a complaint.</p>}
        </section>
      )}

      <section className="panel ops-table-panel">
        <div className="ops-table-heading"><div><span className="panel-kicker">Support Queue</span><h2>Complaint Records</h2></div><span>{complaints.length} records</span></div>
        <div className="complaint-card-list">
          {complaints.map((complaint) => {
            const user = profileMap[complaint.user_id || ''];
            return (
              <article className="complaint-card" key={complaint.id}>
                <div className="complaint-card-main">
                  <div className="complaint-avatar"><MessageIcon size={18}/></div>
                  <div>
                    <div className="complaint-title-row"><strong>{complaint.title}</strong><span className={`status-pill ${complaint.status}`}>{complaint.status}</span></div>
                    <p>{complaint.description}</p>
                    <div className="complaint-meta"><span>#{complaint.id}</span><span>{user?.name || 'Unknown user'}</span><span>{user?.email || ''}</span><span>{new Date(complaint.created_at).toLocaleString()}</span></div>
                  </div>
                </div>
                <select className="table-select" value={complaint.status} onChange={(e) => changeStatus(complaint.id, e.target.value as Complaint['status'])}><option value="pending">Pending</option><option value="resolved">Resolved</option></select>
              </article>
            );
          })}
          {!loading && complaints.length === 0 && <div className="empty-table"><MessageIcon size={28}/><strong>No complaints yet</strong><span>Use “Add Complaint” to create the first complaint.</span></div>}
          {loading && <div className="empty-table"><strong>Loading complaints...</strong></div>}
        </div>
      </section>
    </AdminShell>
  );
}
