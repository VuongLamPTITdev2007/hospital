import {
  Home,
  Stethoscope,
  Calendar,
  Activity,
  Pill,
  MessageSquare,
  Shield
} from 'lucide-react';

export const ROLE_LABELS = {
  patient: 'Bệnh nhân',
  doctor: 'Bác sĩ',
  pharmacist: 'Dược sĩ',
  admin: 'Quản trị viên'
};

export const ROLE_BADGE_STYLES = {
  patient: 'bg-primary-50 text-primary-800 border-primary-200 dark:bg-primary-950/70 dark:text-primary-200 dark:border-primary-800',
  doctor: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-200 dark:border-teal-800',
  pharmacist: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800',
  admin: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800'
};

export const ROLE_HOME_PATH = {
  patient: '/',
  doctor: '/examination',
  pharmacist: '/pharmacy',
  admin: '/admin'
};

export const isStaffRole = (role) => ['doctor', 'pharmacist', 'admin'].includes(role);

export const getRoleLabel = (role) => ROLE_LABELS[role] || 'Khách';

export const getInitials = (fullName) => {
  if (!fullName) return 'MC';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getNavItemsForRole = (role, isAuthenticated) => {
  if (!isAuthenticated || role === 'patient') {
    return [
      { to: '/', label: 'Trang chủ', icon: Home, end: true },
      { to: '/doctors', label: 'Đội ngũ Bác sĩ', icon: Stethoscope },
      { to: '/booking', label: 'Đặt lịch khám', icon: Calendar },
      { to: '/community', label: 'Hỏi đáp sức khỏe', icon: MessageSquare }
    ];
  }

  if (role === 'doctor') {
    return [
      { to: '/', label: 'Tổng quan', icon: Home, end: true },
      { to: '/examination', label: 'Bàn khám bệnh', icon: Activity },
      { to: '/pharmacy', label: 'Kê đơn & Dược', icon: Pill },
      { to: '/community', label: 'Hỏi đáp y khoa', icon: MessageSquare },
      { to: '/doctors', label: 'Danh bạ Bác sĩ', icon: Stethoscope }
    ];
  }

  if (role === 'pharmacist') {
    return [
      { to: '/', label: 'Tổng quan', icon: Home, end: true },
      { to: '/pharmacy', label: 'Kho dược & Cấp phát', icon: Pill },
      { to: '/community', label: 'Hỏi đáp y khoa', icon: MessageSquare },
      { to: '/doctors', label: 'Danh bạ Bác sĩ', icon: Stethoscope }
    ];
  }

  if (role === 'admin') {
    return [
      { to: '/', label: 'Tổng quan', icon: Home, end: true },
      { to: '/admin', label: 'Quản trị & Báo cáo', icon: Shield },
      { to: '/examination', label: 'Bàn khám bệnh', icon: Activity },
      { to: '/pharmacy', label: 'Kho dược', icon: Pill },
      { to: '/doctors', label: 'Đội ngũ Bác sĩ', icon: Stethoscope },
      { to: '/community', label: 'Hỏi đáp', icon: MessageSquare }
    ];
  }

  return [
    { to: '/', label: 'Trang chủ', icon: Home, end: true },
    { to: '/doctors', label: 'Đội ngũ Bác sĩ', icon: Stethoscope },
    { to: '/community', label: 'Hỏi đáp sức khỏe', icon: MessageSquare }
  ];
};
