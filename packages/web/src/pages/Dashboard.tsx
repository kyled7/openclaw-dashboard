import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { MessageSquare, Clock, FileText, Monitor, Activity, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function Dashboard() {
  const { data: sessions } = useApi('/api/sessions');
  const { data: crons } = useApi('/api/crons');
  const { data: memory } = useApi('/api/memory');
  const { data: system } = useApi('/api/system');

  const formatUptime = (uptimeSeconds: number) => {
    const days = Math.floor(uptimeSeconds / 86400);
    const hours = Math.floor((uptimeSeconds % 86400) / 3600);
    const minutes = Math.floor((uptimeSeconds % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const stats = [
    {
      title: 'Active Sessions',
      value: (sessions as any)?.data?.length || 0,
      icon: MessageSquare,
      color: 'from-blue-500 to-cyan-500',
      textColor: 'text-blue-400',
      href: '/sessions',
    },
    {
      title: 'Cron Jobs',
      value: (crons as any)?.data?.length || 0,
      icon: Clock,
      color: 'from-emerald-500 to-teal-500',
      textColor: 'text-emerald-400',
      href: '/crons',
    },
    {
      title: 'Memory Files',
      value: (memory as any)?.files?.length || 0,
      icon: FileText,
      color: 'from-purple-500 to-pink-500',
      textColor: 'text-purple-400',
      href: '/memory',
    },
    {
      title: 'Uptime',
      value: (system as any)?.uptime ? formatUptime((system as any).uptime) : '—',
      icon: Monitor,
      color: 'from-amber-500 to-orange-500',
      textColor: 'text-amber-400',
      href: '/system',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <Activity className="w-5 h-5 text-indigo-400" />
          <h1 className="text-2xl font-bold text-white tracking-tight">Overview</h1>
        </div>
        <p className="text-sm text-slate-400 ml-8">Monitor your OpenClaw agent ecosystem</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.title}
            to={stat.href}
            className="stat-card rounded-xl border border-slate-700/40 bg-slate-800/50 p-5 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-lg bg-gradient-to-br ${stat.color} shadow-lg`} style={{ boxShadow: `0 4px 14px rgba(0,0,0,0.2)` }}>
                <stat.icon className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
            <p className="text-xs text-slate-500 font-medium mt-1">{stat.title}</p>
          </Link>
        ))}
      </div>

      {/* Recent & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Sessions" subtitle={`${(sessions as any)?.data?.length || 0} active`}>
          <div className="space-y-2">
            {(sessions as any)?.data?.slice(0, 5).map((session: any, index: number) => (
              <div 
                key={session.key || index} 
                className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"></div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{session.key}</div>
                    <div className="text-xs text-slate-500">{session.kind}</div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 flex-shrink-0 ml-3">
                  {session.created ? new Date(session.created).toLocaleDateString() : '—'}
                </div>
              </div>
            ))}
            {(!(sessions as any)?.data || (sessions as any).data.length === 0) && (
              <div className="text-slate-500 text-center py-8 text-sm">No active sessions</div>
            )}
          </div>
        </Card>

        <Card title="System Status" subtitle={(system as any)?.hostname || ''}>
          <div className="space-y-3">
            {[
              { label: 'Hostname', value: (system as any)?.hostname },
              { label: 'Platform', value: (system as any)?.platform },
              { label: 'Node.js', value: (system as any)?.nodeVersion },
              { label: 'CPU Cores', value: (system as any)?.cpus },
              { label: 'Disk', value: (system as any)?.diskUsage?.usedPercent },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-700/20 last:border-0">
                <span className="text-xs text-slate-500 font-medium">{label}</span>
                <span className="text-sm text-white font-mono">{value || '—'}</span>
              </div>
            ))}
            {(system as any)?.totalMemory && (system as any)?.freeMemory && (
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-500">Memory</span>
                  <span className="text-slate-400">
                    {(((system as any).totalMemory - (system as any).freeMemory) / (system as any).totalMemory * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-slate-700/50 rounded-full h-1.5 progress-bar">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${((system as any).totalMemory - (system as any).freeMemory) / (system as any).totalMemory * 100}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;
