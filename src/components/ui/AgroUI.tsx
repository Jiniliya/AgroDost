/**
 * AgroDost 2.0 - Shared Design System UI Components
 * Enforces cohesive visual hierarchy, zero-pill metadata discipline,
 * tabular numerals, accessible contrast, and smooth responsiveness.
 */

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  category?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  image?: string;
  imageAlt?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  category,
  icon,
  actions,
  image,
  imageAlt,
}) => {
  return (
    <div className="agro-card overflow-hidden">
      {image ? (
        <div className="relative min-h-[156px] sm:min-h-[176px] flex items-end p-5 sm:p-6">
          <img
            src={image}
            alt={imageAlt || title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#123D2A]/92 via-[#123D2A]/78 to-[#123D2A]/45" />
          <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              {category && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B5D957] mb-1.5">
                  {category}
                </p>
              )}
              <div className="flex items-center gap-3">
                {icon && (
                  <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center text-[#B5D957] shrink-0">
                    {icon}
                  </div>
                )}
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {title}
                </h1>
              </div>
              {subtitle && (
                <p className="text-sm text-[#E6F0DF]/90 mt-1.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
          <div className="max-w-2xl">
            {category && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#176B45] mb-1">
                {category}
              </p>
            )}
            <div className="flex items-center gap-3">
              {icon && (
                <div className="w-10 h-10 rounded-xl bg-[#E6F0DF] flex items-center justify-center text-[#123D2A] shrink-0">
                  {icon}
                </div>
              )}
              <h1 className="text-xl sm:text-2xl font-bold text-[#202820] tracking-tight">
                {title}
              </h1>
            </div>
            {subtitle && (
              <p className="text-sm text-[#778477] mt-1.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'green' | 'amber' | 'sky' | 'rose' | 'forest';
  onClick?: () => void;
}

const TONE_ICON_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'bg-[#E6F0DF] text-[#123D2A]',
  green: 'bg-[#E6F0DF] text-[#176B45]',
  amber: 'bg-[#FFF5D9] text-[#A46800]',
  sky: 'bg-[#E3F4FB] text-[#106687]',
  rose: 'bg-[#FDECEC] text-[#B42318]',
  forest: 'bg-[#123D2A] text-[#B5D957]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`agro-card p-4 sm:p-5 text-left w-full ${
        onClick ? 'agro-card-interactive cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#778477] truncate">{label}</p>
          <p className="text-xl sm:text-2xl font-bold text-[#202820] tabular-nums mt-1 tracking-tight">
            {value}
          </p>
        </div>
        {icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TONE_ICON_STYLES[tone]}`}
          >
            {icon}
          </div>
        )}
      </div>
      {sublabel && (
        <p className="text-xs text-[#778477] mt-2 truncate">{sublabel}</p>
      )}
    </Tag>
  );
};

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
    <div>
      <h2 className="text-base sm:text-lg font-bold text-[#202820] tracking-tight">{title}</h2>
      {subtitle && <p className="text-xs sm:text-sm text-[#778477] mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'ai';
}

const BADGE_STYLES: Record<NonNullable<StatusBadgeProps['variant']>, string> = {
  success: 'bg-[#E6F0DF] text-[#123D2A]',
  warning: 'bg-[#FFF5D9] text-[#8F5900]',
  danger: 'bg-[#FDECEC] text-[#B42318]',
  info: 'bg-[#E3F4FB] text-[#0E5E7C]',
  neutral: 'bg-[#F1F4EF] text-[#516051]',
  ai: 'bg-[#F3F0FF] text-[#5B3CC4]',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ children, variant = 'neutral' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${BADGE_STYLES[variant]}`}
  >
    {children}
  </span>
);

interface SearchToolbarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}

export const SearchToolbar: React.FC<SearchToolbarProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  children,
}) => (
  <div className="agro-card p-3.5 flex flex-col md:flex-row items-stretch md:items-center gap-3">
    <div className="relative flex-1">
      <Search className="w-4 h-4 text-[#778477] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#E5EAE2] bg-[#F7F8EF]/70 text-sm text-[#202820] placeholder:text-[#778477] focus:bg-white focus:border-[#176B45] focus:outline-none transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#778477] hover:text-[#202820] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="agro-card p-8 sm:p-10 text-center flex flex-col items-center justify-center">
    <div className="w-12 h-12 rounded-2xl bg-[#E6F0DF] text-[#176B45] flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-base font-bold text-[#202820]">{title}</h3>
    <p className="text-sm text-[#778477] mt-1 max-w-md leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

interface ChartCardProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, rightSlot, children }) => (
  <div className="agro-card p-5">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="text-sm sm:text-base font-bold text-[#202820]">{title}</h3>
        {subtitle && <p className="text-xs text-[#778477] mt-0.5">{subtitle}</p>}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
    {children}
  </div>
);

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-[#123D2A] via-[#176B45] to-[#66B84A]',
}) => {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br ${fallbackGradient} ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
