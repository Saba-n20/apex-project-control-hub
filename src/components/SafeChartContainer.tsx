import React, { useState, useEffect, useRef } from 'react';

interface SafeChartContainerProps {
  children: React.ReactNode;
}

export default function SafeChartContainer({ children }: SafeChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasValidSize, setHasValidSize] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const rect = entries[0].contentRect;
      // Ensure container has actual layout presence with positive dimensions
      if (rect.width > 0 && rect.height > 0) {
        setHasValidSize(true);
      } else {
        setHasValidSize(false);
      }
    });

    resizeObserver.observe(element);

    // Primary initial verification synchronous check
    const initialRect = element.getBoundingClientRect();
    if (initialRect.width > 0 && initialRect.height > 0) {
      setHasValidSize(true);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative" style={{ minWidth: '100%', minHeight: '100%' }}>
      {hasValidSize ? (
        children
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/30 rounded-lg animate-pulse">
          <div className="w-4 h-4 border-2 border-slate-200 dark:border-slate-800 border-t-indigo-505 dark:border-t-indigo-400 rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
