import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { RefreshCw, Clock, Play, Pause } from 'lucide-react';

function CronJobs() {
  const { data, loading, error, refetch } = useApi('/api/crons');

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleString();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-emerald-400" />
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Cron Jobs</h1>
            <p className="text-sm text-slate-400">Scheduled tasks and automation</p>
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

      <Card title="Scheduled Jobs" subtitle={`${(data as any)?.data?.length || 0} jobs`}>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-indigo-400 mx-auto"></div>
            <p className="text-slate-500 mt-3 text-sm">Loading cron jobs…</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-700/30">
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Schedule</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Last Run</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Next Run</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Payload</th>
                </tr>
              </thead>
              <tbody>
                {(data as any)?.data?.map((job: any, index: number) => (
                  <tr key={job.id || index} className="table-row border-b border-slate-700/20">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-2">
                        {job.enabled ? (
                          <Play className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Pause className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span className="text-sm font-medium text-white">{job.name || job.id || 'Unnamed'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6">
                      <code className="text-xs bg-slate-700/50 px-2 py-1 rounded-md text-slate-300 font-mono border border-slate-600/30">
                        {job.schedule || '—'}
                      </code>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`badge ${job.enabled ? 'badge-green' : 'badge-red'}`}>
                        {job.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-sm text-slate-500">{formatDate(job.lastRun)}</td>
                    <td className="py-3.5 px-6 text-sm text-slate-500">{formatDate(job.nextRun)}</td>
                    <td className="py-3.5 px-6 max-w-xs">
                      <span className="text-sm text-slate-400 font-mono truncate block">
                        {job.command || job.task || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!(data as any)?.data || (data as any).data.length === 0) && !loading && (
              <div className="text-center py-12">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No cron jobs configured</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export default CronJobs;
