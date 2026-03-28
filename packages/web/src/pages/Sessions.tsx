import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { RefreshCw, MessageSquare } from 'lucide-react';

function Sessions() {
  const { data, loading, error, refetch } = useApi('/api/sessions');

  const formatDate = (dateString: string) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString();
  };

  const truncateMessage = (message: string, maxLength: number = 80) => {
    if (!message) return '—';
    return message.length > maxLength ? message.substring(0, maxLength) + '…' : message;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-5 h-5 text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Sessions</h1>
            <p className="text-sm text-slate-400">Active OpenClaw agent sessions</p>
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

      <Card title="Active Sessions" subtitle={`${(data as any)?.data?.length || 0} sessions`}>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-indigo-400 mx-auto"></div>
            <p className="text-slate-500 mt-3 text-sm">Loading sessions…</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-700/30">
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Key</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Kind</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Last Message</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Created</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {(data as any)?.data?.map((session: any, index: number) => (
                  <tr key={session.key || index} className="table-row border-b border-slate-700/20">
                    <td className="py-3.5 px-6">
                      <span className="text-sm font-medium text-white font-mono">{session.key || '—'}</span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="badge badge-blue">{session.kind || 'unknown'}</span>
                    </td>
                    <td className="py-3.5 px-6 max-w-xs">
                      <span className="text-sm text-slate-400">{truncateMessage(session.lastMessage)}</span>
                    </td>
                    <td className="py-3.5 px-6 text-sm text-slate-500">{formatDate(session.created)}</td>
                    <td className="py-3.5 px-6">
                      <span className="badge badge-green">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!(data as any)?.data || (data as any).data.length === 0) && !loading && (
              <div className="text-center py-12">
                <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No active sessions</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export default Sessions;
