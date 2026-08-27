'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import { ArrowUpIcon, CarIcon, ChartIcon, MessageIcon, ShieldIcon, UsersIcon, WalletIcon } from '../../components/Icons';
import { campRideFacade } from '../../services/CampRideAdminFacade';
import { DashboardRealtimeObserver } from '../../lib/patterns/observer/DashboardRealtimeObserver';

type Stats = { totalPassengers: number; totalDrivers: number; totalRevenue: number; pendingKyc: number };

const revenuePoints = [18, 26, 45, 51, 43, 66, 58, 72, 49, 61, 46, 74, 70, 92, 82, 88, 76, 112];

function Sparkline({ values }: { values: number[] }) {
  const points = useMemo(() => {
    const min = Math.min(...values); const max = Math.max(...values); const span = max - min || 1;
    return values.map((v, i) => `${(i/(values.length-1))*100},${42-((v-min)/span)*34}`).join(' ');
  }, [values]);
  return <svg className="sparkline" viewBox="0 0 100 46" preserveAspectRatio="none"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.2" vectorEffect="non-scaling-stroke"/><polyline points={`0,46 ${points} 100,46`} className="spark-fill" /></svg>;
}

function RevenueChart() {
  const path = revenuePoints.map((v,i) => `${(i/(revenuePoints.length-1))*100},${88-(v/120)*70}`).join(' ');
  return (
    <div className="chart-wrap">
      <div className="chart-grid-lines"><span/><span/><span/><span/><span/></div>
      <div className="chart-y"><span>$20K</span><span>$15K</span><span>$10K</span><span>$5K</span><span>$0</span></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="revenue-svg"><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4f8cff" stopOpacity=".35"/><stop offset="1" stopColor="#4f8cff" stopOpacity="0"/></linearGradient></defs><polygon points={`0,94 ${path} 100,94`} fill="url(#area)"/><polyline points={path} fill="none" stroke="#5e9cff" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></svg>
      <div className="chart-labels"><span>May 1</span><span>May 6</span><span>May 11</span><span>May 16</span><span>May 21</span><span>May 26</span><span>May 31</span></div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ totalPassengers: 0, totalDrivers: 0, totalRevenue: 0, pendingKyc: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadStats = async () => {
      try {
        const next = await campRideFacade.getDashboardStats();
        if (mounted) setStats(next);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const observer = new DashboardRealtimeObserver();
    const unsubscribe = observer.subscribe(() => { void loadStats(); });
    observer.start();
    void loadStats();

    return () => {
      mounted = false;
      unsubscribe();
      observer.stop();
    };
  }, []);

  const cards = [
    { title: 'Total Passengers', value: loading ? '—' : stats.totalPassengers.toLocaleString(), delta: '12.5%', icon: UsersIcon, tone: 'blue', spark: [12,20,16,30,26,38,35,44] },
    { title: 'Total Drivers', value: loading ? '—' : stats.totalDrivers.toLocaleString(), delta: '8.7%', icon: CarIcon, tone: 'cyan', spark: [10,14,20,18,26,28,36,40] },
    { title: 'Total Revenue', value: loading ? '—' : `$${stats.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, delta: '15.3%', icon: WalletIcon, tone: 'green', spark: [16,22,19,35,32,41,44,55] },
    { title: 'Pending KYC', value: loading ? '—' : stats.pendingKyc.toLocaleString(), delta: '5.2%', icon: ShieldIcon, tone: 'violet', spark: [40,34,36,29,27,22,18,16], down: true },
  ];

  return <AdminShell>
    <section className="page-heading-row"><div><span className="eyebrow">Overview</span><h1>Dashboard</h1><p>Welcome back. Here is what is happening across CampRide today.</p></div><button className="date-chip">This Month <span>⌄</span></button></section>
    <div className="metric-grid">{cards.map(({ title,value,delta,icon:Icon,tone,spark,down }) => <article className={`metric-card tone-${tone}`} key={title}><div className="metric-card-top"><span className="metric-icon"><Icon size={21}/></span><span className={`metric-delta ${down ? 'down' : ''}`}><ArrowUpIcon size={13}/>{delta}</span></div><span className="metric-label">{title}</span><strong className="metric-value">{value}</strong><div className="metric-footer"><span>{down ? 'from last month' : 'from last month'}</span><Sparkline values={spark}/></div></article>)}</div>

    <div className="dashboard-grid-main">
      <article className="panel revenue-panel"><div className="panel-title-row"><div><span className="panel-kicker">ANALYTICS</span><h2>Revenue Overview</h2></div><button className="ghost-chip">This Month ⌄</button></div><RevenueChart/><div className="revenue-summary"><div><strong>${stats.totalRevenue.toLocaleString()}</strong><span>Total Revenue</span></div><div><strong>${Math.max(stats.totalRevenue/3, 0).toLocaleString(undefined,{maximumFractionDigits:0})}</strong><span>Highest Day</span></div><div><strong>${Math.max(stats.totalRevenue/31,0).toLocaleString(undefined,{maximumFractionDigits:0})}</strong><span>Average Day</span></div><div><strong className="positive">15.3%</strong><span>Growth Rate</span></div></div></article>

      <article className="panel activity-panel"><div className="panel-title-row"><div><span className="panel-kicker">LIVE FEED</span><h2>Recent Activity</h2></div><button className="link-button">View all</button></div><div className="activity-list">
        {[{i:UsersIcon,t:'New driver registered',s:'Rasel Ahmed joined',time:'2m ago',c:'blue'},{i:CarIcon,t:'Ride completed',s:'Ride #CR98321 completed',time:'15m ago',c:'green'},{i:MessageIcon,t:'New complaint received',s:'From passenger #P7821',time:'1h ago',c:'amber'},{i:ShieldIcon,t:'Driver KYC approved',s:'Sajjad Hossain approved',time:'1h ago',c:'violet'},{i:WalletIcon,t:'Payout processed',s:'$2,450 paid to drivers',time:'3h ago',c:'cyan'}].map((a,idx)=>{const Icon=a.i;return <div className="activity-item" key={idx}><span className={`activity-icon ${a.c}`}><Icon size={17}/></span><div><strong>{a.t}</strong><span>{a.s}</span></div><time>{a.time}</time></div>})}
      </div></article>
    </div>

    <div className="dashboard-grid-bottom">
      <article className="panel quick-panel"><div className="panel-title-row"><div><span className="panel-kicker">OPERATIONS</span><h2>Quick Actions</h2></div></div><div className="quick-grid"><a href="/drivers"><span className="quick-icon blue"><ShieldIcon/></span><div><strong>Review KYC</strong><span>Verify pending driver documents</span></div><b>→</b></a><a href="/rides"><span className="quick-icon cyan"><CarIcon/></span><div><strong>Manage Rides</strong><span>Monitor ride activity</span></div><b>→</b></a><a href="/complaints"><span className="quick-icon amber"><MessageIcon/></span><div><strong>Complaints</strong><span>Handle rider feedback</span></div><b>→</b></a><a href="/analytics"><span className="quick-icon violet"><ChartIcon/></span><div><strong>Analytics</strong><span>Explore platform performance</span></div><b>→</b></a></div></article>
      <article className="panel system-panel"><div className="panel-title-row"><div><span className="panel-kicker">HEALTH</span><h2>System Status</h2></div><span className="live-badge"><span/> LIVE</span></div><div className="system-status-big"><span className="system-shield"><ShieldIcon size={29}/></span><div><strong>All Systems Operational</strong><span>Cloud services are running normally</span></div></div><div className="system-bars"><div><span><b>API Gateway</b><em>99.9%</em></span><i><u style={{width:'99%'}}/></i></div><div><span><b>Authentication</b><em>100%</em></span><i><u style={{width:'100%'}}/></i></div><div><span><b>Database</b><em>99.8%</em></span><i><u style={{width:'98%'}}/></i></div></div></article>
    </div>
  </AdminShell>;
}
