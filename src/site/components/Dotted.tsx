import React from "react";

interface DottedProps {
  parts: string[];
  className?: string;
}

/**
 * Noura's real drawn-dot separator.
 * In Darbareh Pro FaNum, middots («·» / «•») visually read as Persian zero («۰»),
 * so Noura always uses a drawn geometric dot between facts.
 */
export const Dotted: React.FC<DottedProps> = ({ parts, className = "" }) => {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && (
            <span
              aria-hidden="true"
              className="inline-block h-1 w-1 shrink-0 rounded-full bg-current opacity-40"
            />
          )}
          <span>{part}</span>
        </React.Fragment>
      ))}
    </span>
  );
};
