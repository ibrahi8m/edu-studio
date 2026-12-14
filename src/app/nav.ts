import {
  BookOpen,
  LayoutDashboard,
  MonitorPlay,
  ScanLine,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  KeyRound,
  Mic,
  Swords,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../auth/session';
import { canAccess } from '../auth/types';

export type NavGroup = 'main' | 'authoring' | 'delivery' | 'management';

export interface NavItem {
  path: string;
  label: string;
  short: string;
  icon: LucideIcon;
  group: NavGroup;
  /** Phase in the foundation plan that builds this screen. */
  phase: number;
  /** Shown in the phone's bottom bar. */
  mobilePrimary?: boolean;
}

export const NAV: NavItem[] = [
  { path: '/', label: 'لوحة الصف', short: 'الصف', icon: LayoutDashboard, group: 'main', phase: 0, mobilePrimary: true },
  { path: '/class', label: 'طلاب صفّي', short: 'الطلاب', icon: UsersRound, group: 'main', phase: 0, mobilePrimary: true },
  { path: '/receive', label: 'استلام النتائج', short: 'الاستلام', icon: ScanLine, group: 'main', phase: 0, mobilePrimary: true },
  { path: '/learn', label: 'معاينة رحلة الطالب', short: 'الرحلة', icon: MonitorPlay, group: 'delivery', phase: 0, mobilePrimary: true },
  { path: '/battle', label: 'معركة الصف (للعرض)', short: 'المعركة', icon: Swords, group: 'delivery', phase: 0 },
  { path: '/voices', label: 'الأصوات', short: 'الأصوات', icon: Mic, group: 'delivery', phase: 0 },
  { path: '/guide', label: 'دليل المعلم', short: 'الدليل', icon: BookOpen, group: 'delivery', phase: 0 },
  { path: '/ai-studio', label: 'IBRAHI8M AI Design Studio', short: 'AI Studio', icon: Sparkles, group: 'delivery', phase: 9 },
  { path: '/users', label: 'المستخدمون والصلاحيات', short: 'المستخدمون', icon: ShieldCheck, group: 'management', phase: 9 },
  { path: '/settings', label: 'الإعدادات', short: 'الإعدادات', icon: Settings, group: 'management', phase: 0 },
  { path: '/about', label: 'عن المشروع', short: 'عن المشروع', icon: UserRound, group: 'management', phase: 0 },
  { path: '/account', label: 'حسابي', short: 'حسابي', icon: KeyRound, group: 'management', phase: 9 },
];

/** 1.5.0: the navigation a role may see (the route guard checks the same rule). */
export function useNav(): NavItem[] {
  const role = useAuth().user?.role;
  return role ? NAV.filter((n) => canAccess(role, n.path)) : [];
}

export const GROUP_LABEL: Record<NavGroup, string> = {
  main: '',
  authoring: '',
  delivery: 'التعلّم',
  management: 'الإدارة',
};

export const PHASES: { n: number; title: string }[] = [
  { n: 0, title: 'الأساس دون اتصال' },
  { n: 1, title: 'البيانات والمشاريع' },
  { n: 2, title: 'منشئ الدروس' },
  { n: 3, title: 'الاختبارات والتصحيح' },
  { n: 4, title: 'بيئة المتعلم والنتائج' },
  { n: 5, title: 'استوديو التصميم' },
  { n: 6, title: 'المكتبة والنسخ' },
  { n: 7, title: 'الهوية والمحتوى التجريبي' },
  { n: 8, title: 'التغليف والتسليم' },
  { n: 9, title: 'التطوير الشامل (1.1.0)' },
];

export const CURRENT_PHASE = 9;
