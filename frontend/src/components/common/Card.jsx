import React from 'react';

const Card = ({
  children,
  className = '',
  onClick,
  hover = false,
  padding = 'p-4', // 16px default
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl shadow-soft border border-slate-100 ${padding} ${
        hover ? 'hover:shadow-md hover:border-teal-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
