'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { campRideFacade } from '../services/CampRideAdminFacade';
import { BellIcon, CarIcon, ChartIcon, CloseIcon, HomeIcon, LogOutIcon, MenuIcon, MessageIcon, MoonIcon, SearchIcon, SettingsIcon, ShieldIcon, UsersIcon } from './Icons';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { href: '/drivers', label: 'Drivers', icon: UsersIcon, badge: 'KYC' },
  { href: '/rides', label: 'Rides', icon: CarIcon },
  { href: '/complaints', label: 'Complaints', icon: MessageIcon },
  { href: '/analytics', label: 'Analytics', icon: ChartIcon },
  { href: '/settings', label: 'Settings', icon: SettingsIcon },
];

const notifications = [
  { title: 'KYC review required', text: 'A driver verification request is waiting.', time: 'Now', tone: 'blue' },
  { title: 'Ride completed', text: 'A recent ride was completed successfully.', time: '15m', tone: 'green' },
  { title: 'New complaint', text: 'A passenger submitted new feedback.', time: '1h', tone: 'amber' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [adminName, setAdminName] = useState('Admin User');
  const [adminEmail, setAdminEmail] = useState('');
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedTheme = (localStorage.getItem('campride-theme') as 'dark' | 'light' | null) || 'dark';
    setTheme(savedTheme);
    document.documentElement.classList.toggle('light-theme', savedTheme === 'light');

    const loadProfile = async () => {
      const profile = await campRideFacade.getCurrentAdminProfile();
      if (!profile) return;
      setAdminEmail(profile.email);
      setAdminName(profile.name);
    };
    loadProfile();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const logout = async () => {
    await campRideFacade.signOut();
    router.push('/');
  };

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('campride-theme', next);
    document.documentElement.classList.toggle('light-theme', next === 'light');
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = search.trim().toLowerCase();
    if (!q) return;
    if (q.includes('driver') || q.includes('kyc')) router.push('/drivers');
    else if (q.includes('ride')) router.push('/rides');
    else if (q.includes('complaint')) router.push('/complaints');
    else if (q.includes('analytic') || q.includes('revenue')) router.push('/analytics');
    else if (q.includes('setting') || q.includes('profile')) router.push('/settings');
    else router.push('/dashboard');
    setSearch('');
  };

  const initials = adminName.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'AU';

  return (
    <div className="admin-app-shell">
      <div className={`mobile-backdrop ${mobileOpen ? 'show' : ''}`} onClick={() => setMobileOpen(false)} />
      <aside className={`admin-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><CarIcon size={23} /></div>
          <div>
            <div className="brand-title">CampRide</div>
            <div className="brand-subtitle">Admin Portal</div>
          </div>
          <button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"><CloseIcon /></button>
        </div>

        <div className="sidebar-label">Workspace</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link href={item.href} key={item.href} className={`nav-link ${active ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
                <span className="nav-icon"><Icon size={20} /></span>
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />
        <div className="status-card">
          <div className="status-icon"><ShieldIcon size={20} /></div>
          <div>
            <div className="status-title">System Status</div>
            <div className="status-value"><span className="status-dot" /> Operational</div>
          </div>
        </div>
        <button type="button" className="dark-mode-row theme-button" onClick={toggleTheme}>
          <span><MoonIcon size={17} /> {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          <span className={`toggle ${theme === 'dark' ? 'on' : ''}`}><span /></span>
        </button>
        <button onClick={logout} className="logout-button"><LogOutIcon size={18}/> Sign out</button>
      </aside>

      <div className="admin-content-column">
        <header className="admin-topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open sidebar"><MenuIcon /></button>
          <form className="topbar-search" onSubmit={handleSearch}>
            <SearchIcon size={18}/>
            <input ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search drivers, rides, settings..." />
            <kbd>/</kbd>
          </form>
          <div className="topbar-actions">
            <div className="topbar-popover-wrap">
              <button
                className={`icon-button notification-button ${notificationsOpen ? 'active' : ''}`}
                onClick={() => { setNotificationsOpen((v) => !v); setProfileOpen(false); }}
                aria-label="Notifications"
              >
                <BellIcon size={19}/><span className="notification-dot">3</span>
              </button>
              {notificationsOpen && (
                <div className="topbar-dropdown notification-dropdown">
                  <div className="dropdown-heading"><div><strong>Notifications</strong><span>3 unread updates</span></div><button onClick={() => setNotificationsOpen(false)}>×</button></div>
                  <div className="notification-list">
                    {notifications.map((item) => (
                      <div className="notification-row" key={item.title}>
                        <span className={`notification-pulse ${item.tone}`} />
                        <div><strong>{item.title}</strong><span>{item.text}</span></div>
                        <time>{item.time}</time>
                      </div>
                    ))}
                  </div>
                  <Link className="dropdown-footer-link" href="/dashboard" onClick={() => setNotificationsOpen(false)}>View dashboard activity →</Link>
                </div>
              )}
            </div>

            <div className="topbar-popover-wrap profile-wrap">
              <button
                className={`admin-profile profile-button ${profileOpen ? 'active' : ''}`}
                onClick={() => { setProfileOpen((v) => !v); setNotificationsOpen(false); }}
              >
                <div className="avatar-ring"><div className="avatar">{initials}</div></div>
                <div className="admin-profile-copy"><strong>{adminName}</strong><span>Super Admin</span></div>
                <span className="profile-caret">⌄</span>
              </button>
              {profileOpen && (
                <div className="topbar-dropdown profile-dropdown">
                  <div className="profile-dropdown-head">
                    <div className="avatar-ring large"><div className="avatar">{initials}</div></div>
                    <div><strong>{adminName}</strong><span>{adminEmail || 'Administrator'}</span></div>
                  </div>
                  <div className="dropdown-divider" />
                  <Link href="/settings" onClick={() => setProfileOpen(false)}><SettingsIcon size={17}/> Profile & Settings</Link>
                  <button onClick={toggleTheme}><MoonIcon size={17}/> Switch to {theme === 'dark' ? 'Light' : 'Dark'} mode</button>
                  <div className="dropdown-divider" />
                  <button className="danger" onClick={logout}><LogOutIcon size={17}/> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
