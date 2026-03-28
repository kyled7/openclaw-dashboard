import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Clock, 
  FileText, 
  Globe, 
  Monitor,
  Bot,
  Zap
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Sessions', href: '/sessions', icon: MessageSquare },
  { name: 'Cron Jobs', href: '/crons', icon: Clock },
  { name: 'Memory', href: '/memory', icon: FileText },
  { name: 'Gateway', href: '/gateway', icon: Globe },
  { name: 'System', href: '/system', icon: Monitor },
];

function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-slate-900">
      {/* Sidebar */}
      <div className="flex flex-col w-64 border-r border-slate-700/50">
        {/* Logo */}
        <div className="flex items-center h-16 px-5 gap-3 border-b border-slate-700/50">
          <div className="relative">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 pulse-dot"></div>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">Agent Dashboard</h1>
            <p className="text-[10px] text-slate-500 font-medium">OpenClaw Monitor</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <div className="px-3 mb-3">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Navigation</p>
          </div>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || 
              (item.href !== '/' && location.pathname.startsWith(item.href));
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
              >
                <item.icon
                  className={`mr-3 flex-shrink-0 h-4.5 w-4.5 ${
                    isActive ? 'text-indigo-400' : 'text-slate-500'
                  }`}
                  style={{ width: 18, height: 18 }}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 mx-3 mb-3 rounded-lg bg-gradient-to-br from-slate-800/50 to-slate-800/30 border border-slate-700/30">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300">Mochi 🍡</span>
          </div>
          <p className="text-[10px] text-slate-500">Admin's Mac mini • OpenClaw</p>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-900 p-8">
          <div className="page-enter max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
