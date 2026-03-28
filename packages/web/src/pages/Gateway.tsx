import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { RefreshCw, Globe, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

function Gateway() {
  const { data, loading, error, refetch } = useApi('/api/gateway/status');

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'running': case 'active': case 'online':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'stopped': case 'inactive': case 'offline':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-amber-400" />;
    }
  };

  const formatValue = (value: any) => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    return String(value);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Gateway</h1>
            <p className="text-sm text-slate-400">OpenClaw gateway daemon</p>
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
          <p className="text-slate-500 mt-3 text-sm">Loading gateway status…</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Status">
            <div className="space-y-2">
              {(data as any)?.status && Object.entries((data as any).status).map(([key, value]: [string, any]) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30">
                  <div className="flex items-center gap-2">
                    {key.toLowerCase().includes('status') && getStatusIcon(String(value))}
                    <span className="text-sm text-slate-400 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </div>
                  {key.toLowerCase().includes('status') ? (
                    <span className={`badge ${
                      String(value).toLowerCase().match(/running|active|online/) ? 'badge-green' :
                      String(value).toLowerCase().match(/stopped|inactive/) ? 'badge-red' : 'badge-yellow'
                    }`}>
                      {formatValue(value)}
                    </span>
                  ) : (
                    <span className="text-sm text-white font-mono">{formatValue(value)}</span>
                  )}
                </div>
              ))}
              {(!(data as any)?.status || Object.keys((data as any).status).length === 0) && (
                <div className="text-center py-8 text-slate-500 text-sm">No status information</div>
              )}
            </div>
          </Card>

          <Card title="Configuration">
            {(data as any)?.config ? (
              <div className="space-y-2">
                {Object.entries((data as any).config).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-3 rounded-lg bg-slate-700/30">
                    <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-sm text-white font-mono">
                      {typeof value === 'object' ? (
                        <pre className="whitespace-pre-wrap text-xs text-slate-300">{JSON.stringify(value, null, 2)}</pre>
                      ) : formatValue(value)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 text-sm">No configuration found</div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

export default Gateway;
