import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { RefreshCw, Monitor, Cpu, HardDrive, MemoryStick } from 'lucide-react';

function System() {
  const { data, loading, error, refetch } = useApi('/api/system');

  const formatUptime = (s: number) => {
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  const formatBytes = (bytes: number) => {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes, i = 0;
    while (size >= 1024 && i < units.length - 1) { size /= 1024; i++; }
    return `${size.toFixed(1)} ${units[i]}`;
  };

  const memPercent = () => {
    if (!(data as any)?.totalMemory || !(data as any)?.freeMemory) return 0;
    return (((data as any).totalMemory - (data as any).freeMemory) / (data as any).totalMemory * 100);
  };

  const stats = [
    { title: 'Uptime', value: (data as any)?.uptime ? formatUptime((data as any).uptime) : '—', icon: Monitor, color: 'from-emerald-500 to-teal-500' },
    { title: 'CPU Cores', value: (data as any)?.cpus || '—', subtitle: `${(data as any)?.platform || ''} ${(data as any)?.arch || ''}`, icon: Cpu, color: 'from-blue-500 to-cyan-500' },
    { title: 'Memory', value: `${memPercent().toFixed(0)}%`, subtitle: (data as any)?.totalMemory ? `${formatBytes((data as any).totalMemory)} total` : '', icon: MemoryStick, color: 'from-purple-500 to-pink-500' },
    { title: 'Disk', value: (data as any)?.diskUsage?.usedPercent || '—', subtitle: (data as any)?.diskUsage?.size ? `${(data as any).diskUsage.size} total` : '', icon: HardDrive, color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Monitor className="w-5 h-5 text-amber-400" />
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">System</h1>
            <p className="text-sm text-slate-400">Hardware and system details</p>
          </div>
        </div>
        <button onClick={refetch} disabled={loading} className="btn-primary">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-red-300 text-sm">Error: {error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-indigo-400 mx-auto"></div>
          <p className="text-slate-500 mt-3 text-sm">Loading system info…</p>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s) => (
              <div key={s.title} className="stat-card rounded-xl border border-slate-700/40 bg-slate-800/50 p-5">
                <div className={`p-2.5 rounded-lg bg-gradient-to-br ${s.color} w-fit mb-4 shadow-lg`} style={{ boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }}>
                  <s.icon className="w-4 h-4 text-white" style={{ width: 18, height: 18 }} />
                </div>
                <p className="text-2xl font-bold text-white tracking-tight">{s.value}</p>
                <p className="text-xs text-slate-500 font-medium mt-1">{s.title}</p>
                {s.subtitle && <p className="text-[10px] text-slate-600 mt-0.5">{s.subtitle}</p>}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Details */}
            <Card title="Details">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Hostname', value: (data as any)?.hostname },
                  { label: 'Platform', value: (data as any)?.platform },
                  { label: 'Architecture', value: (data as any)?.arch },
                  { label: 'Node.js', value: (data as any)?.nodeVersion },
                ].map(({ label, value }) => (
                  <div key={label} className="p-3 rounded-lg bg-slate-700/30">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">{label}</div>
                    <div className="text-sm text-white font-mono">{value || '—'}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Memory */}
            <Card title="Memory">
              <div className="space-y-3">
                {[
                  { label: 'Total', value: (data as any)?.totalMemory ? formatBytes((data as any).totalMemory) : '—' },
                  { label: 'Used', value: (data as any)?.totalMemory && (data as any)?.freeMemory ? formatBytes((data as any).totalMemory - (data as any).freeMemory) : '—' },
                  { label: 'Free', value: (data as any)?.freeMemory ? formatBytes((data as any).freeMemory) : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-slate-700/20 last:border-0">
                    <span className="text-xs text-slate-500 font-medium">{label}</span>
                    <span className="text-sm text-white font-mono">{value}</span>
                  </div>
                ))}
                {(data as any)?.totalMemory && (data as any)?.freeMemory && (
                  <div className="pt-1">
                    <div className="flex justify-between text-[10px] mb-1.5">
                      <span className="text-slate-500">Usage</span>
                      <span className="text-slate-400">{memPercent().toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2 progress-bar">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500" style={{ width: `${memPercent()}%` }}></div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Load Average */}
            {(data as any)?.loadAverage && (
              <Card title="Load Average">
                <div className="space-y-3">
                  {['1 min', '5 min', '15 min'].map((label, i) => (
                    <div key={label} className="flex justify-between py-2 border-b border-slate-700/20 last:border-0">
                      <span className="text-xs text-slate-500 font-medium">{label}</span>
                      <span className="text-sm text-white font-mono">{(data as any).loadAverage[i]?.toFixed(2) || '—'}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Disk */}
            {(data as any)?.diskUsage && (
              <Card title="Disk">
                <div className="space-y-3">
                  {[
                    { label: 'Filesystem', value: (data as any).diskUsage.filesystem },
                    { label: 'Size', value: (data as any).diskUsage.size },
                    { label: 'Used', value: (data as any).diskUsage.used },
                    { label: 'Available', value: (data as any).diskUsage.available },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between py-2 border-b border-slate-700/20 last:border-0">
                      <span className="text-xs text-slate-500 font-medium">{label}</span>
                      <span className="text-sm text-white font-mono">{value}</span>
                    </div>
                  ))}
                  <div className="pt-1">
                    <div className="flex justify-between text-[10px] mb-1.5">
                      <span className="text-slate-500">Usage</span>
                      <span className="text-slate-400">{(data as any).diskUsage.usedPercent}</span>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2 progress-bar">
                      <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-500" style={{ width: (data as any).diskUsage.usedPercent }}></div>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default System;
