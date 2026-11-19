"use client";

import { useEffect } from "react";

/**
 * ScrollObserver activates .scroll-reveal elements when they enter the viewport.
 * Provides staggered upward-fade animations for headings, descriptions, and feature cards.
 * Includes a safety fallback so no element can ever stay invisible.
 */
export function ScrollObserver() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealElements = () => {
      const elements = document.querySelectorAll<HTMLElement>(".scroll-reveal:not(.is-revealed)");
      elements.forEach((el) => {
        el.classList.add("is-revealed");
      });
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    const elements = document.querySelectorAll<HTMLElement>(".scroll-reveal");
    elements.forEach((el) => {
      // If already in initial viewport, reveal immediately with slight natural stagger
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        requestAnimationFrame(() => {
          el.classList.add("is-revealed");
        });
      } else {
        observer.observe(el);
      }
    });

    // Safety timeout: reveal any remaining elements after 2.5s so nothing ever stays hidden
    const safetyTimer = setTimeout(() => {
      revealElements();
    }, 2500);

    return () => {
      observer.disconnect();
      clearTimeout(safetyTimer);
    };
  }, []);

  return null;
}

