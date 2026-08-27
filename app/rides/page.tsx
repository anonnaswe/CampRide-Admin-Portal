'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { CarIcon, CheckIcon, XIcon } from '../../components/Icons';
import { campRideFacade } from '../../services/CampRideAdminFacade';

type Profile = { id: string; name: string; email: string; role: 'passenger' | 'driver' | 'admin' };
type Ride = {
  id: number;
  passenger_id: string | null;
  driver_id: string | null;
  pickup_location: string;
  drop_location: string;
  status: 'requested' | 'active' | 'completed' | 'cancelled';
  fare: number;
  created_at: string;
};

const emptyForm = {
  passenger_id: '',
  driver_id: '',
  pickup_location: '',
  drop_location: '',
  fare: '',
  status: 'requested' as Ride['status'],
};

export default function RidesPage() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');

  const passengers = useMemo(() => profiles.filter((p) => p.role === 'passenger'), [profiles]);
  const drivers = useMemo(() => profiles.filter((p) => p.role === 'driver'), [profiles]);
  const profileMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);

  async function loadData() {
    setLoading(true);
    try {
      const [rideData, profileData] = await campRideFacade.getRidesAndProfiles();
      setRides(rideData as Ride[]);
      setProfiles(profileData as Profile[]);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not load data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addRide(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    if (!form.passenger_id || !form.driver_id || !form.pickup_location.trim() || !form.drop_location.trim() || !form.fare) {
      setMessage('Please fill in every ride field.');
      return;
    }

    setSaving(true);
    try {
      await campRideFacade.createRide({
        passenger_id: form.passenger_id,
        driver_id: form.driver_id,
        pickup_location: form.pickup_location.trim(),
        drop_location: form.drop_location.trim(),
        fare: Number(form.fare),
        status: form.status,
      });
      setMessage('Ride added successfully.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not add ride.');
      setSaving(false);
      return;
    }
    setSaving(false);
    setForm(emptyForm);
    setShowForm(false);
    loadData();
  }

  async function changeStatus(id: number, status: Ride['status']) {
    try {
      await campRideFacade.updateRideStatus(id, status);
      loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update ride.');
    }
  }

  const totalRevenue = rides.filter((r) => r.status === 'completed').reduce((sum, r) => sum + Number(r.fare || 0), 0);
  const activeCount = rides.filter((r) => r.status === 'active').length;

  return (
    <AdminShell>
      <section className="page-heading-row">
        <div>
          <span className="eyebrow">Operations</span>
          <h1>Ride Management</h1>
          <p>Create rides, assign drivers and monitor every trip from Supabase.</p>
        </div>
        <button className="primary-action" onClick={() => setShowForm((v) => !v)}>
          {showForm ? <XIcon size={15} /> : <CarIcon size={15} />} {showForm ? 'Close Form' : 'Add Ride'}
        </button>
      </section>

      <section className="ops-summary-grid">
        <article className="panel ops-summary-card"><span>Total Rides</span><strong>{rides.length}</strong><small>All ride records</small></article>
        <article className="panel ops-summary-card cyan"><span>Active Rides</span><strong>{activeCount}</strong><small>Trips currently active</small></article>
        <article className="panel ops-summary-card green"><span>Completed Revenue</span><strong>৳{totalRevenue.toFixed(0)}</strong><small>Completed rides only</small></article>
      </section>

      {message && <div className="ops-message">{message}</div>}

      {showForm && (
        <section className="panel ops-form-panel">
          <div className="panel-title-row"><div><span className="panel-kicker">New Record</span><h2>Add a Ride</h2></div></div>
          <form className="ops-form-grid" onSubmit={addRide}>
            <label><span>Passenger</span><select value={form.passenger_id} onChange={(e) => setForm({ ...form, passenger_id: e.target.value })} required><option value="">Select passenger</option>{passengers.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.email}</option>)}</select></label>
            <label><span>Driver</span><select value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })} required><option value="">Select driver</option>{drivers.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.email}</option>)}</select></label>
            <label><span>Pickup Location</span><input value={form.pickup_location} onChange={(e) => setForm({ ...form, pickup_location: e.target.value })} placeholder="Dhanmondi" required /></label>
            <label><span>Drop Location</span><input value={form.drop_location} onChange={(e) => setForm({ ...form, drop_location: e.target.value })} placeholder="Gulshan" required /></label>
            <label><span>Fare (BDT)</span><input type="number" min="0" step="0.01" value={form.fare} onChange={(e) => setForm({ ...form, fare: e.target.value })} placeholder="550" required /></label>
            <label><span>Status</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Ride['status'] })}><option value="requested">Requested</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
            <div className="ops-form-actions"><button type="submit" className="settings-primary" disabled={saving}><CheckIcon size={14} /> {saving ? 'Saving...' : 'Save Ride'}</button></div>
          </form>
          {(passengers.length === 0 || drivers.length === 0) && <p className="ops-hint">You need at least one passenger and one driver in the profiles table before creating a ride.</p>}
        </section>
      )}

      <section className="panel ops-table-panel">
        <div className="ops-table-heading"><div><span className="panel-kicker">Database</span><h2>Ride Records</h2></div><span>{rides.length} records</span></div>
        <div className="table-scroll">
          <table className="advanced-table ops-table">
            <thead><tr><th>Ride</th><th>Passenger</th><th>Driver</th><th>Route</th><th>Fare</th><th>Status</th><th>Created</th><th>Update</th></tr></thead>
            <tbody>
              {rides.map((ride) => (
                <tr key={ride.id}>
                  <td className="primary-cell">#{ride.id}</td>
                  <td><strong>{profileMap[ride.passenger_id || '']?.name || 'Unknown'}</strong><small>{profileMap[ride.passenger_id || '']?.email || ''}</small></td>
                  <td><strong>{profileMap[ride.driver_id || '']?.name || 'Unknown'}</strong><small>{profileMap[ride.driver_id || '']?.email || ''}</small></td>
                  <td><strong>{ride.pickup_location}</strong><small>→ {ride.drop_location}</small></td>
                  <td className="primary-cell">৳{Number(ride.fare).toFixed(0)}</td>
                  <td><span className={`status-pill ${ride.status}`}>{ride.status}</span></td>
                  <td className="muted-cell">{new Date(ride.created_at).toLocaleDateString()}</td>
                  <td><select className="table-select" value={ride.status} onChange={(e) => changeStatus(ride.id, e.target.value as Ride['status'])}><option value="requested">Requested</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rides.length === 0 && <div className="empty-table"><CarIcon size={28}/><strong>No rides yet</strong><span>Use “Add Ride” to create the first ride.</span></div>}
          {loading && <div className="empty-table"><strong>Loading ride records...</strong></div>}
        </div>
      </section>
    </AdminShell>
  );
}
