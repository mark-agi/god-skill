import React, { useEffect, useRef, useState } from 'react';

export interface AppleDropdownOption {
  value: string;
  label: string;
  subtitle?: string;
  disabled?: boolean;
}

interface ApplePillDropdownProps {
  value: string;
  options: AppleDropdownOption[];
  onChange: (value: string) => void;
  prefix?: string;
  ariaLabel?: string;
  minMenuWidth?: number;
  align?: 'left' | 'right';
}

/**
 * 「神」 (shen) Standard Custom Frosted Liquid Glass Dropdown.
 * Eliminates native OS <select> clipping and ugly browser chrome in both Light & Dark themes.
 */
export const ApplePillDropdown: React.FC<ApplePillDropdownProps> = ({
  value,
  options,
  onChange,
  prefix,
  ariaLabel,
  minMenuWidth = 220,
  align = 'left',
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const activeOpt = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="apple-dd-wrap">
      <button
        type="button"
        className={`apple-dd-trigger ${open ? 'is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || activeOpt?.label}
        onClick={() => setOpen((v) => !v)}
      >
        {prefix && <span className="apple-dd-prefix">{prefix}</span>}
        <span className="apple-dd-val">{activeOpt?.label || value}</span>
        <svg
          className={`apple-dd-chevron ${open ? 'is-open' : ''}`}
          width="11"
          height="11"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="apple-dd-menu"
          role="listbox"
          style={{
            minWidth: minMenuWidth,
            right: align === 'right' ? 0 : undefined,
            left: align === 'left' ? 0 : undefined,
          }}
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={opt.disabled}
                className={`apple-dd-item ${selected ? 'is-selected' : ''}`}
                onClick={() => {
                  if (opt.disabled) return;
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span className="apple-dd-item-copy">
                  <strong>{opt.label}</strong>
                  {opt.subtitle && <small>{opt.subtitle}</small>}
                </span>
                {selected && (
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3.2 8.4L6.6 11.8L13 4.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
