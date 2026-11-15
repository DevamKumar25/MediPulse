import React from 'react';
import { Video, Check, Clock, X, AlertCircle } from 'lucide-react';

const Badge = ({
  children,
  status,
  variant = 'default',
  size = 'md',
  className = '',
  icon = true
}) => {
  // Normalize status if provided
  let normalized = status ? status.toLowerCase() : null;

  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
  let IconComponent = null;

  if (normalized === 'confirmed' || normalized === 'paid' || normalized === 'completed' || variant === 'success') {
    colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    IconComponent = Check;
  } else if (normalized === 'pending' || normalized === 'processing' || variant === 'warning') {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    IconComponent = Clock;
  } else if (normalized === 'cancelled' || normalized === 'unpaid' || variant === 'danger') {
    colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
    IconComponent = X;
  } else if (normalized === 'rejected' || variant === 'muted') {
    colorClasses = 'bg-slate-100 text-slate-600 border-slate-300';
    IconComponent = AlertCircle;
  } else if (variant === 'video') {
    colorClasses = 'bg-teal-50 text-teal-700 border-teal-200 font-medium';
    IconComponent = Video;
  } else if (variant === 'teal') {
    colorClasses = 'bg-teal-100 text-teal-800 border-teal-200';
  } else if (variant === 'orange') {
    colorClasses = 'bg-orange-50 text-accent-orange border-orange-200 font-semibold';
  }

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  };

  const displayText = children || (status ? status.charAt(0).toUpperCase() + status.slice(1) : '');

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${colorClasses} ${sizes[size]} ${className}`}>
      {icon && IconComponent && <IconComponent className="w-3 h-3 stroke-[2.5]" />}
      <span>{displayText}</span>
    </span>
  );
};

export default Badge;
