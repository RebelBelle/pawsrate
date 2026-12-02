import React, { useEffect, useRef } from 'react';
import { Tooltip as BootstrapTooltip } from 'bootstrap/dist/js/bootstrap.bundle.min.js';

interface TooltipProps {
  children: React.ReactNode;
  className?: string;
  title: string;
}

// The wrapper receives hover, so the tooltip also works on disabled buttons.
export const Tooltip: React.FC<TooltipProps> = ({
  children,
  className = '',
  title,
}) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const tooltip = new BootstrapTooltip(wrapper, { title });
    const hideTooltip = () => tooltip.hide();
    wrapper.addEventListener('click', hideTooltip);

    return () => {
      wrapper.removeEventListener('click', hideTooltip);
      tooltip.dispose();
    };
  }, [title]);

  return (
    <span
      ref={wrapperRef}
      className={['d-inline-block', className].filter(Boolean).join(' ')}>
      {children}
    </span>
  );
};
