
import React from 'react';

interface BannerProps {
  text: string;
  title?: string;
  className?: string;
  icon?: React.ReactNode;
}

export const Banner: React.FC<BannerProps> = ({ text, title, className = 'bg-blue-100 text-blue-800', icon }) => {
  return (
    <div className={`p-4 rounded-lg text-sm font-medium flex items-start ${className}`} role="alert">
      {icon}
      <div>
        {title && <h3 className="font-bold mb-1">{title}</h3>}
        <p>{text}</p>
      </div>
    </div>
  );
};
