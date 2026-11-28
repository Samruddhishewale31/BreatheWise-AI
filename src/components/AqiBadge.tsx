import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { getUsAqiCategory } from '../shared/aqi';
import type { AqiSeverityLevel } from '../shared/types';

export function SeverityIcon({
  severity,
  className = 'h-4 w-4',
}: {
  severity: AqiSeverityLevel;
  className?: string;
}) {
  switch (severity) {
    case 'good':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'moderate':
      return <Info className={className} aria-hidden="true" />;
    case 'sensitive':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'unhealthy':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'very_unhealthy':
    case 'hazardous':
      return <AlertOctagon className={className} aria-hidden="true" />;
    default:
      return <HelpCircle className={className} aria-hidden="true" />;
  }
}

export function AqiStatusTag({
  aqi,
  compact = false,
}: {
  aqi: number | null | undefined;
  compact?: boolean;
}) {
  const info = getUsAqiCategory(aqi);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${info.badgeBgClass} ${info.badgeTextClass} ${info.borderClass}`}
    >
      <SeverityIcon severity={info.severity} className="h-3.5 w-3.5 shrink-0" />
      <span>{info.label}</span>
      {!compact && aqi !== null && aqi !== undefined && (
        <span className="font-mono opacity-80">· {aqi} US AQI</span>
      )}
    </span>
  );
}
