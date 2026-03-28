import { useParams, Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import Card from '../components/Card';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, FileText, RefreshCw } from 'lucide-react';

function MemoryFile() {
  const { filename } = useParams<{ filename: string }>();
  const { data, loading, error, refetch } = useApi(`/api/memory/${filename}`);

  if (!filename) {
    return (
      <div className="text-center py-16">
        <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h1 className="text-xl font-bold text-white">File not found</h1>
        <p className="text-slate-500 text-sm mt-1">No filename provided</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link to="/memory" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Memory
          </Link>
          <div className="w-px h-5 bg-slate-700"></div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl font-bold text-white">{filename}</h1>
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

      <Card title="Content">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-600 border-t-indigo-400 mx-auto"></div>
            <p className="text-slate-500 mt-3 text-sm">Loading…</p>
          </div>
        ) : (data as any)?.content ? (
          <div className="prose prose-invert prose-slate max-w-none 
            prose-headings:font-semibold prose-headings:tracking-tight
            prose-h1:text-xl prose-h1:text-white prose-h1:mb-4
            prose-h2:text-lg prose-h2:text-white prose-h2:mb-3 prose-h2:mt-8
            prose-h3:text-base prose-h3:text-white prose-h3:mb-2 prose-h3:mt-6
            prose-p:text-slate-300 prose-p:leading-relaxed prose-p:text-sm
            prose-li:text-slate-300 prose-li:text-sm
            prose-strong:text-white
            prose-code:text-indigo-300 prose-code:bg-slate-700/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono
            prose-pre:bg-slate-800/80 prose-pre:border prose-pre:border-slate-700/30 prose-pre:rounded-lg
            prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:text-indigo-300
            prose-blockquote:border-indigo-500/50 prose-blockquote:text-slate-400
            prose-hr:border-slate-700/40
            prose-th:text-xs prose-th:text-slate-400 prose-th:font-semibold prose-th:bg-slate-700/30 prose-th:px-3 prose-th:py-2
            prose-td:text-sm prose-td:text-slate-300 prose-td:px-3 prose-td:py-2 prose-td:border-slate-700/20
          ">
            <ReactMarkdown>{(data as any).content}</ReactMarkdown>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 text-sm">File is empty</p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default MemoryFile;
