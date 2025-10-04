import React from 'react';

interface PreloaderProps {
  className?: string;
}

const Preloader: React.FC<PreloaderProps> = ({ className = '' }) => {
  return (
    <div className={`preloader ${className}`}>
      <div className="loader"></div>
    </div>
  );
};

export default Preloader;