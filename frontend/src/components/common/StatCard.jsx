import React from 'react';

const StatCard = ({
  label,
  value = 0,
  icon: Icon,
  color = 'teal',
  sublabel,
  onClick
}) => {
  const colorMap = {
    teal: {
      bg: 'bg-teal-50',
      text: 'text-teal-700',
      border: 'border-teal-100',
      pill: 'bg-teal-600'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-100',
      pill: 'bg-amber-500'
    },
    green: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-100',
      pill: 'bg-emerald-600'
    },
    red: {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-100',
      pill: 'bg-rose-500'
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-100',
      pill: 'bg-blue-600'
    },
    slate: {
      bg: 'bg-slate-50',
      text: 'text-slate-700',
      border: 'border-slate-100',
      pill: 'bg-slate-500'
    }
  };

  const scheme = colorMap[color] || colorMap.teal;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-4 shadow-soft border ${scheme.border} flex items-center justify-between transition-all duration-200 ${
        onClick ? 'hover:shadow-md cursor-pointer hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex flex-col">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
          {sublabel && <span className="text-[11px] text-slate-400 font-medium">{sublabel}</span>}
        </div>
      </div>

      {Icon && (
        <div className={`w-12 h-12 rounded-xl ${scheme.bg} ${scheme.text} flex items-center justify-center`}>
          <Icon className="w-6 h-6 stroke-[1.75]" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
