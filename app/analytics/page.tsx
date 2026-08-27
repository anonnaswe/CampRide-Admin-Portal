import AdminShell from '../../components/AdminShell';
import { ChartIcon } from '../../components/Icons';
export default function AnalyticsPage(){return <AdminShell><section className="page-heading-row"><div><span className="eyebrow">Insights</span><h1>Analytics</h1><p>Explore growth, revenue, rides and operational performance.</p></div></section><article className="panel placeholder-panel"><span className="placeholder-icon violet"><ChartIcon size={34}/></span><h2>Advanced analytics</h2><p>Charts and trend reports can be added here as your dataset grows.</p></article></AdminShell>}
