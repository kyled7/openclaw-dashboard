interface CardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

function Card({ title, children, className = '', subtitle, action }: CardProps) {
  return (
    <div className={`rounded-xl border border-slate-700/40 bg-slate-800/50 backdrop-blur-sm ${className}`}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/30">
        <div>
          <h3 className="text-sm font-semibold text-white tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}

export default Card;
