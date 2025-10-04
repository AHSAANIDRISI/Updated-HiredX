import React, { useState, useEffect } from 'react';

interface AppPreloaderProps {
  duration?: number; // Duration in milliseconds
  onComplete?: () => void;
}

export const AppPreloader: React.FC<AppPreloaderProps> = ({ 
  duration = 4500, // Default 4.5 seconds
  onComplete 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="text-center">
        <img 
          src="/logo.png" 
          alt="Logo" 
          className="w-24 h-24 mx-auto animate-pulse"
        />
      </div>
    </div>
  );
};

export default AppPreloader;