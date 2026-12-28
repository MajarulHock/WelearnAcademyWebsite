'use client';
import React from 'react';
import { Icon } from '@iconify/react';

/**
 * Microsoft Fluent Color (3D/shaded realistic) icon wrapper.
 * Every icon name below is verified against the Iconify fluent-color catalog.
 */
export function FluentIcon({ name, size = 22, className = '' }) {
  return (
    <Icon
      icon={name.includes(':') ? name : `fluent-color:${name}`}
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Verified Fluent Color icon map for the WeLearn Admin Panel.
 */
export const FLUENT_ICONS = {
  dashboard: 'fluent-color:home-24',
  courses: 'fluent-color:book-open-24',
  students: 'fluent-color:people-community-24',
  bootcamps: 'fluent-color:laptop-24',
  about: 'fluent-color:document-text-24',
  content: 'fluent-color:document-edit-24',
  contact: 'fluent-color:location-ripple-24',
  designer: 'fluent-color:design-ideas-24',
  theme: 'fluent-color:paint-brush-24',
  layout: 'fluent-color:text-edit-style-24',
  branding: 'fluent-color:ribbon-24',
  users: 'fluent-color:shield-checkmark-24',
  audit: 'fluent-color:clipboard-text-edit-24',
  database: 'fluent-color:database-24',
  chart: 'fluent-color:data-area-24',
  trophy: 'fluent-color:trophy-24',
  sparkles: 'fluent-color:design-ideas-24',
  settings: 'fluent-color:wrench-screwdriver-24',
  warning: 'fluent-color:warning-24',
  check: 'fluent-color:checkmark-circle-24',
  lock: 'fluent-color:lock-closed-24',
  globe: 'fluent-color:globe-24',
  image: 'fluent-color:image-24',
  upload: 'fluent-color:cloud-24',
  target: 'fluent-color:ribbon-star-24',
  lightbulb: 'fluent-color:lightbulb-filament-24',
  calendar: 'fluent-color:calendar-24',
  clock: 'fluent-color:clock-24',
  star: 'fluent-color:star-24',
  eye: 'fluent-color:content-view-24',
  edit: 'fluent-color:edit-24',
  briefcase: 'fluent-color:briefcase-24',
  faq: 'fluent-color:notebook-question-mark-24',
  flag: 'fluent-color:flag-24',
  announcement: 'fluent-color:alert-24',
};

export {
  Plus,
  MagnifyingGlass,
  PencilSimple,
  Trash,
  X,
  FloppyDisk,
  ArrowsClockwise,
  SignOut,
  ArrowSquareOut,
  List,
  Eye,
  EyeSlash,
  LockKey,
  User,
  Key,
  EnvelopeSimple,
  Phone,
  CalendarBlank,
  CheckCircle,
  WarningCircle,
  CloudArrowUp,
  LinkSimple,
  CircleNotch,
  Funnel,
  CaretRight,
  ArrowLeft,
  ShieldCheck,
  Power,
  Student,
  BookBookmark,
  Info,
} from '@phosphor-icons/react';
