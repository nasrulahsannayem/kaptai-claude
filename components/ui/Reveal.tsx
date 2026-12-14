'use client';

import { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
  rootMargin?: string;
}

export function Reveal({ children, className = '', delay = 0, threshold = 0.1, rootMargin = '0px' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              setIsVisible(true);
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [delay, threshold, rootMargin]);

  return (
    <div
      ref={ref}
      className={`reveal ${isVisible ? 'in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// Staggered reveal for lists
interface StaggeredRevealProps {
  children: React.ReactNode | React.ReactNode[];
  className?: string;
  itemClassName?: string;
  baseDelay?: number;
  staggerDelay?: number;
}

export function StaggeredReveal({ children, className = '', itemClassName = '', baseDelay = 0, staggerDelay = 100 }: StaggeredRevealProps) {
  const childrenArray = Array.isArray(children) ? children : [children];

  return (
    <div className={className}>
      {childrenArray.map((child, index) => (
        <Reveal key={index} delay={baseDelay + index * staggerDelay} className={itemClassName}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}