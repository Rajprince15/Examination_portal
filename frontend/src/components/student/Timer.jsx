import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const Timer = ({ initialSeconds, onTimeUp }) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      onTimeUp?.();
      return;
    }

    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [seconds, onTimeUp]);

  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = seconds < 300; // Less than 5 minutes
  const isCritical = seconds < 60; // Less than 1 minute

  return (
    <div 
      className={`flex items-center gap-2 font-mono text-2xl font-bold ${
        isCritical ? 'text-red-500' : isLowTime ? 'text-yellow-500' : ''
      }`}
      data-testid="timer"
    >
      <Clock className={`h-5 w-5 ${isCritical ? 'animate-pulse' : ''}`} />
      <span>{formatTime(seconds)}</span>
    </div>
  );
};
