import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import { RefreshCw, FileText, Search, Brain, Calendar } from 'lucide-react';

function Memory() {
  const { data, loading, error, refetch } = useApi('/api/memory');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const response = await fetch(`/api/memory/search?q=${encodeURIComponent(searchQuery)}`);
      const results = await response.json();
      setSearchResults(results);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setSearching(false);
    }
  };

  const getFileIcon = (filename: string, isMemoryRoot: boolean) => {
    if (isMemoryRoot) return <Brain className="w-4 h-4 text-purple-400" />;
    if (filename.match(/^\d{4}-\d{2}-\d{2}\.md$/)) return <Calendar className="w-4 h-4 text-blue-400" />;
    return <FileText className="w-4 h-4 text-slate-500" />;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-purple-400" />
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Memory</h1>
            <p className="text-sm text-slate-400">Agent memory and daily logs</p>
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

      {/* Search */}
      <Card title="Search Memory" className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search across all memory files…"
            className="input-dark flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            disabled={searching || !searchQuery.trim()}
            className="btn-primary"
          >
            <Search className={`w-4 h-4 mr-2 ${searching ? 'animate-spin' : ''}`} />
            Search
          </button>
        </div>

        {searchResults && (
          <div className="mt-4 pt-4 border-t border-slate-700/30">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              {searchResults.results?.length || 0} results for "{searchResults.query}"
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {searchResults.results?.map((result: any, index: number) => (
                <div key={index} className="p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-colors">
                  <div className="flex items-center justify-between mb-1.5">
                    <Link to={`/memory/${result.filename}`} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
                      {result.filename}
                    </Link>
                    <span className="text-[10px] text-slate-600 font-mono">Line {result.lineNumber}</span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono bg-slate-800/50 p-2 rounded border border-slate-700/20">
                    {result.line}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* File List */}
      <Card title="Files" subtitle={`${(data as any)?.files?.length || 0} files`}>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-indigo-400 mx-auto"></div>
            <p className="text-slate-500 mt-3 text-sm">Loading memory files…</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-700/30">
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">File</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                  <th className="text-left py-3 px-6 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Modified</th>
                </tr>
              </thead>
              <tbody>
                {(data as any)?.files?.map((file: any, index: number) => (
                  <tr key={file.filename || index} className="table-row border-b border-slate-700/20">
                    <td className="py-3.5 px-6">
                      <Link to={`/memory/${file.filename}`} className="flex items-center gap-2.5 text-indigo-400 hover:text-indigo-300 transition-colors">
                        {getFileIcon(file.filename, file.isMemoryRoot)}
                        <span className="text-sm font-medium">{file.filename}</span>
                      </Link>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`badge ${
                        file.isMemoryRoot ? 'badge-purple' :
                        file.filename.match(/^\d{4}-\d{2}-\d{2}\.md$/) ? 'badge-blue' : 'badge-slate'
                      }`}>
                        {file.isMemoryRoot ? 'Long-term' : file.filename.match(/^\d{4}-\d{2}-\d{2}\.md$/) ? 'Daily' : 'Other'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-sm text-slate-500 font-mono">{formatFileSize(file.size)}</td>
                    <td className="py-3.5 px-6 text-sm text-slate-500">{formatDate(file.mtime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!(data as any)?.files || (data as any).files.length === 0) && !loading && (
              <div className="text-center py-12">
                <FileText className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No memory files found</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export default Memory;
