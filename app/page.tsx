'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { campRideFacade } from '../services/CampRideAdminFacade';
import { CarIcon, ShieldIcon, CheckIcon } from '../components/Icons';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await campRideFacade.signInAdmin(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
      setLoading(false);
    }
  };

  return (
    <main className="login-scene">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />
      <div className="login-shell">
        <section className="login-showcase">
          <div className="login-brand"><span className="brand-mark large"><CarIcon size={26}/></span><span>CampRide</span><em>Admin Portal</em></div>
          <div className="showcase-copy">
            <span className="secure-pill"><span className="pulse-dot" /> Secure operations center</span>
            <h1>Control every ride.<br/><span>See every signal.</span></h1>
            <p>A modern command center for drivers, rides, revenue, KYC and rider experience.</p>
            <div className="showcase-features">
              <div><span><CheckIcon size={16}/></span> Real-time insights</div>
              <div><span><CheckIcon size={16}/></span> Centralized administration</div>
              <div><span><CheckIcon size={16}/></span> Secure Supabase access</div>
            </div>
          </div>
          <div className="showcase-metrics">
            <div><strong>24/7</strong><span>Admin access</span></div>
            <div><strong>100%</strong><span>Cloud based</span></div>
            <div><strong>Fast</strong><span>KYC workflow</span></div>
          </div>
        </section>

        <section className="login-panel-wrap">
          <form className="login-card-advanced" onSubmit={handleLogin}>
            <div className="login-shield"><ShieldIcon size={29}/></div>
            <div className="login-heading"><span>WELCOME BACK</span><h2>Sign in to CampRide</h2><p>Enter your admin credentials to continue.</p></div>
            {error && <div className="login-error">{error}</div>}
            <label className="field-label">Email address</label>
            <div className="field-wrap"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@campride.com" required /></div>
            <div className="field-title-row"><label className="field-label">Password</label><span>Secure access</span></div>
            <div className="field-wrap"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required /></div>
            <button className="primary-login" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in to dashboard'} <span>→</span></button>
            <div className="login-trust"><ShieldIcon size={15}/> Secure · Trusted · Reliable</div>
          </form>
        </section>
      </div>
    </main>
  );
}
