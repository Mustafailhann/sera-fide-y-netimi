"use client";

import { useState, useEffect } from "react";
import { Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageGuideProps {
  pageKey: string;
  title: string;
  description: string;
  features?: string[];
}

export function PageGuide({ pageKey, title, description, features }: PageGuideProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Check localStorage safely after component mounts on the client
    const isDismissed = localStorage.getItem(`hide_guide_${pageKey}`);
    if (!isDismissed) {
      setIsVisible(true);
    }
  }, [pageKey]);

  // Don't render anything during SSR or if it's dismissed
  if (!isMounted || !isVisible) return null;

  const handleDismiss = () => {
    localStorage.setItem(`hide_guide_${pageKey}`, "true");
    setIsVisible(false);
  };

  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-900/20 border border-indigo-100 dark:border-indigo-800/50 p-6 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 mt-1 bg-indigo-100 dark:bg-indigo-900 p-2 rounded-full">
          <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="flex-1 space-y-1 pr-6">
          <h3 className="text-lg font-semibold text-indigo-900 dark:text-indigo-100">{title}</h3>
          <p className="text-indigo-700/90 dark:text-indigo-300/90 text-sm leading-relaxed">
            {description}
          </p>
          {features && features.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {features.map((feature, idx) => (
                <li key={idx} className="flex items-center text-sm text-indigo-800 dark:text-indigo-200">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500 mr-2" />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <div className="pt-4">
            <Button 
              onClick={handleDismiss}
              variant="outline" 
              size="sm"
              className="bg-white/60 dark:bg-zinc-900/60 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 hover:text-indigo-800 dark:hover:bg-indigo-800 transition-colors"
            >
              Anladım / Kapat
            </Button>
          </div>
        </div>
        <button 
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1.5 text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-800/50 rounded-full transition-colors"
          aria-label="Kapat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
