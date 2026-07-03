import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  className?: string;
  children?: React.ReactNode;
  [key: string]: any;
}

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn("bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col", className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: CardProps) {
  return (
    <div
      className={cn("px-5 pt-5 pb-2 flex items-center justify-between", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-sm font-bold text-slate-700 flex items-center", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: CardProps) {
  return (
    <div
      className={cn("p-5 pt-0 flex-1", className)}
      {...props}
    />
  );
}

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  colorType?: 'default' | 'success' | 'warning' | 'danger' | 'primary';
}

export function KPICard({ title, value, subtitle, trend, colorType = 'default' }: KPICardProps) {
  let borderClass = '';
  let valueColor = 'text-slate-800';
  let subtitleColor = 'text-slate-400';
  
  if (colorType === 'success') {
    valueColor = 'text-green-600';
    borderClass = 'border-l-4 border-l-green-500';
  } else if (colorType === 'danger') {
    valueColor = 'text-red-600';
    borderClass = 'border-l-4 border-l-red-500';
  } else if (colorType === 'warning') {
    valueColor = 'text-orange-500';
    borderClass = 'border-l-4 border-l-orange-400';
  } else if (colorType === 'primary') {
    valueColor = 'text-slate-800';
    borderClass = 'border-l-4 border-l-blue-500';
  }

  return (
    <div className={cn("bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between", borderClass)}>
      <div className="text-xs font-semibold text-slate-500 uppercase mb-1 tracking-wider">{title}</div>
      <div className="flex items-baseline justify-between mt-1">
        <span className={cn("text-2xl font-black", valueColor)}>{value}</span>
        {subtitle && <span className={cn("ml-2 text-xs font-medium", subtitleColor)}>{subtitle}</span>}
      </div>
    </div>
  );
}
