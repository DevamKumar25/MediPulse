import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const Logo = ({ size = 'md', to = '/', showTagline = true, light = false }) => {
  const isSmall = size === 'sm';
  const isLarge = size === 'lg';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group select-none">
      <div className={`relative flex items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform duration-200 ${
        isSmall ? 'w-8 h-8' : isLarge ? 'w-12 h-12' : 'w-10 h-10'
      }`}>
        {/* Heart + Cross composite icon */}
        <Heart className={`${isSmall ? 'w-4 h-4' : isLarge ? 'w-6 h-6' : 'w-5 h-5'} fill-white text-white`} />
        <span className="absolute -top-1 -right-1 bg-accent-orange text-white rounded-full p-0.5 shadow-sm">
          <Plus className={`${isSmall ? 'w-2.5 h-2.5' : isLarge ? 'w-3.5 h-3.5' : 'w-3 h-3'} stroke-[3]`} />
        </span>
      </div>

      <div className="flex flex-col">
        <span className={`font-bold tracking-tight leading-none ${
          light ? 'text-white' : 'text-slate-900'
        } ${isSmall ? 'text-base' : isLarge ? 'text-2xl' : 'text-xl'}`}>
          Nirog <span className={light ? 'text-teal-200' : 'text-teal-600'}>Care</span>
        </span>
        {showTagline && (
          <span className={`text-[10px] tracking-wide font-medium mt-0.5 ${
            light ? 'text-teal-100/80' : 'text-slate-500'
          }`}>
            Your Health, Our Priority
          </span>
        )}
      </div>
    </Link>
  );
};

export default Logo;
