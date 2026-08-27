'use client';

import { useEffect, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { CheckIcon, FileIcon, ShieldIcon, XIcon } from '../../components/Icons';
import { campRideFacade } from '../../services/CampRideAdminFacade';

type KycRow = { id: number; status: string; document_url: string; profiles?: { name?: string; email?: string } | null };

export default function DriverManagement() {
  const [rows, setRows] = useState<KycRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all'|'pending'|'approved'|'rejected'>('pending');

  async function load() {
    setLoading(true);
    try {
      const data = await campRideFacade.getDriverKyc(filter);
      setRows((data as KycRow[]) || []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(()=>{ load(); }, [filter]);

  async function verify(id:number,status:'approved'|'rejected') {
    try {
      await campRideFacade.reviewDriverKyc(id, status);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not update KYC status.');
    }
  }

  return <AdminShell>
    <section className="page-heading-row"><div><span className="eyebrow">Verification Center</span><h1>Driver KYC Management</h1><p>Review driver identity documents and approve trusted partners.</p></div><button className="primary-action"><ShieldIcon size={17}/> Add New Driver</button></section>
    <article className="panel kyc-panel"><div className="kyc-toolbar"><div className="tab-list">{(['all','pending','approved','rejected'] as const).map(t=><button key={t} onClick={()=>setFilter(t)} className={filter===t?'active':''}>{t[0].toUpperCase()+t.slice(1)}</button>)}</div><div className="table-count">{rows.length} records</div></div>
      <div className="table-scroll"><table className="advanced-table"><thead><tr><th>Driver</th><th>Contact</th><th>Documents</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan={6}><div className="empty-table">Loading driver records...</div></td></tr> : rows.length===0 ? <tr><td colSpan={6}><div className="empty-table"><ShieldIcon size={34}/><strong>No records found</strong><span>There are no {filter} KYC requests right now.</span></div></td></tr> : rows.map((row,idx)=><tr key={row.id}><td><div className="driver-cell"><span className="driver-avatar">{(row.profiles?.name || 'D').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span><div><strong>{row.profiles?.name || 'Unknown Driver'}</strong><span>Driver #{String(row.id).padStart(4,'0')}</span></div></div></td><td><span className="primary-cell">{row.profiles?.email || 'No email'}</span></td><td><a className="document-button" href={row.document_url} target="_blank" rel="noreferrer"><FileIcon size={16}/> View file</a></td><td><span className={`status-pill ${row.status}`}>{row.status}</span></td><td><span className="muted-cell">Aug {24-idx}, 2026</span></td><td><div className="action-row">{row.status==='pending' ? <><button className="approve-btn" onClick={()=>verify(row.id,'approved')}><CheckIcon size={16}/> Approve</button><button className="reject-btn" onClick={()=>verify(row.id,'rejected')}><XIcon size={16}/> Reject</button></> : <span className="done-action">Reviewed</span>}</div></td></tr>)}</tbody></table></div>
    </article>
  </AdminShell>;
}
