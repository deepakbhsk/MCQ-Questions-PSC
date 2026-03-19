import React from 'react';

/**
 * Common LaTeX processing logic for consistency across components.
 * Performance: Hoisted as a pure utility function.
 */
export const processLatex = (text: string) => {
    if (!text) return "";
    let processed = text;
    processed = processed.replace(/\\frac\{([^{}]+)\}\[([^{}]+)\]/g, '\\frac{$1}{$2}');
    processed = processed.replace(/\\frac\{([^{}]+)\}\[([^{}]+)\}/g, '\\frac{$1}{$2}');
    processed = processed.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\]/g, '\\frac{$1}{$2}');
    processed = processed.replace(/\\frac\[([^{}]+)\]\{([^{}]+)\}/g, '\\frac{$1}{$2}');
    processed = processed.replace(/(?<!\$|\d)(\d+\^\{[a-zA-Z]+\})(?!\$)/g, '$$$1$$');
    processed = processed.replace(/\$\$(\d+\^\{.*?\})\$\$/g, '$$$1$$');
    return processed;
};

/**
 * Renders text with bold segments and handles standard MCQ section headers.
 * Performance: Hoisted as a pure utility function.
 */
export const renderTextWithBold = (text: string, isSmallHeader = false) => {
    const latexText = processLatex(text);
    const parts = latexText.split(/(\*\*.*?\*\*)/g).filter(part => part !== '');

    const SECTION_HEADERS = [
        'Correct Answer:',
        'Detailed Explanation:',
        'Core Concept:',
        'Why other options are incorrect:',
        'Explanation:'
    ];

    const headerClass = isSmallHeader
        ? "font-bold text-indigo-700 dark:text-indigo-300 block mt-5 mb-2 text-sm tracking-wide uppercase"
        : "font-bold text-indigo-700 dark:text-indigo-300 block mt-5 mb-2 text-[15px] tracking-wide";

    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
          const content = part.slice(2, -2);
          const isHeader = SECTION_HEADERS.some(header => content.includes(header));

          if (isHeader) {
              return <strong key={i} className={headerClass}>{content}</strong>;
          } else {
              return <strong key={i} className="font-bold text-stone-900 dark:text-stone-100">{content}</strong>;
          }
      }

      let content = part;
      if (i > 0 && parts[i-1].startsWith('**') && parts[i-1].endsWith('**')) {
           const prevContent = parts[i-1].slice(2, -2);
           if (SECTION_HEADERS.some(header => prevContent.includes(header))) {
               content = content.trimStart();
           }
      }
      if (i < parts.length - 1 && parts[i+1].startsWith('**') && parts[i+1].endsWith('**')) {
           const nextContent = parts[i+1].slice(2, -2);
           if (SECTION_HEADERS.some(header => nextContent.includes(header))) {
              content = content.trimEnd();
           }
      }

      return <span key={i} className="text-stone-700 dark:text-stone-300">{content}</span>;
    });
};
