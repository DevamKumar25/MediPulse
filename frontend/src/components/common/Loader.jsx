import React from 'react';
import { Loader2 } from 'lucide-react';

export const Loader = ({ message = 'Loading...', size = 'md', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <Loader2 className={`animate-spin text-teal-600 ${
        size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8'
      }`} />
      {message && <p className="mt-3 text-sm text-slate-500 font-medium">{message}</p>}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl p-4 shadow-soft border border-slate-100 animate-pulse flex flex-col gap-3">
    <div className="w-full h-36 bg-slate-200 rounded-xl"></div>
    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
    <div className="h-3 bg-slate-100 rounded w-1/2"></div>
    <div className="flex justify-between items-center mt-2">
      <div className="h-5 bg-slate-200 rounded w-1/4"></div>
      <div className="h-8 bg-slate-200 rounded-xl w-1/3"></div>
    </div>
  </div>
);

export const DoctorSkeleton = () => (
  <div className="bg-white rounded-2xl p-4 shadow-soft border border-slate-100 animate-pulse flex gap-4">
    <div className="w-20 h-20 bg-slate-200 rounded-2xl shrink-0"></div>
    <div className="flex-1 flex flex-col gap-2">
      <div className="h-4 bg-slate-200 rounded w-2/3"></div>
      <div className="h-3 bg-slate-100 rounded w-1/2"></div>
      <div className="h-3 bg-slate-100 rounded w-1/3"></div>
      <div className="flex gap-2 mt-2">
        <div className="h-8 bg-slate-200 rounded-xl w-24"></div>
        <div className="h-8 bg-slate-200 rounded-xl w-28"></div>
      </div>
    </div>
  </div>
);

export default Loader;
