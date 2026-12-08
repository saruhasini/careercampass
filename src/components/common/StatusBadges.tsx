import React from 'react';
import { AlertTriangle, CheckCircle2, Database, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VerificationStatus } from '../../types';

export const ConnectionBanner: React.FC = () => {
  const { connectionMode } = useApp();

  if (connectionMode === 'supabase') {
    return (
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
        <Database className="w-4 h-4 shrink-0" />
        <span>Supabase PostgreSQL, Authentication & Row-Level Security Active</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/30">
      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
      <span>
        <strong>Local Demo Mode:</strong> Supabase credentials are not configured in <code>.env</code>. Student
        accounts, search history, saved opportunities, assessments, and resumes persist locally in your browser; see{' '}
        <code>supabase/SETUP.md</code> to connect live PostgreSQL.
      </span>
    </div>
  );
};

interface VerificationBadgeProps {
  status: VerificationStatus;
  compact?: boolean;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ status, compact = false }) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
        <CheckCircle2 className="w-3 h-3 shrink-0" />
        <span>{compact ? 'Verified' : 'Verified Reference Data'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
      <Info className="w-3 h-3 shrink-0" />
      <span>{compact ? 'Sample Blueprint' : 'Sample Blueprint — Check Official Portal'}</span>
    </span>
  );
};
