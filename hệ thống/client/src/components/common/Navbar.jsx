import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Phone,
  Clock,
  MapPin
} from 'lucide-react';
import Button from './Button';
import {
  getNavItemsForRole,
  getRoleLabel,
  getInitials,
  ROLE_BADGE_STYLES,
  isStaffRole
} from '../../utils/roleConfig';

const MedCareBrandMark = () => (
  <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
    <rect width="36" height="36" rx="9" className="fill-primary-800 dark:fill-primary-600" />
    <path
      d="M15.5 9h5v6.5H27v5h-6.5V27h-5v-6.5H9v-5h6.5V9z"
      className="fill-[#F7F6F2]"
    />
  </svg>
);

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = getNavItemsForRole(user?.role, isAuthenticated);
  const roleLabel = getRoleLabel(user?.role);
  const roleBadgeClass =
    ROLE_BADGE_STYLES[user?.role] ||
    'bg-stone-100 text-stone-700 border-stone-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
  const staffUser = isAuthenticated && isStaffRole(user?.role);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `relative inline-flex items-center px-3 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap ${
      isActive
        ? 'text-primary-800 dark:text-primary-200 bg-primary-50/90 dark:bg-primary-950/70 font-semibold'
        : 'text-stone-600 dark:text-slate-300 hover:text-primary-800 dark:hover:text-primary-200 hover:bg-stone-100/80 dark:hover:bg-slate-800/80'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'text-primary-800 dark:text-primary-200 bg-primary-50 dark:bg-primary-950/60 font-semibold'
        : 'text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full print:hidden">
      {/* Top Clinical Contact Strip */}
      <div className="hidden lg:block bg-primary-900 dark:bg-[#051a17] text-primary-100/90 border-b border-primary-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-[11px] tracking-wide">
          <div className="flex items-center space-x-5">
            <span className="inline-flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-primary-300" />
              Số 1 Tôn Thất Tùng, Đống Đa, Hà Nội
            </span>
            <span className="inline-flex items-center text-primary-200/80">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-primary-300" />
              Tiếp nhận khám: 07:30 – 20:00 (Thứ 2 – Chủ Nhật)
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {staffUser ? (
              <span className="text-primary-200 font-medium">
                Cổng làm việc nội bộ · {roleLabel}
              </span>
            ) : (
              <a
                href="tel:19006886"
                className="inline-flex items-center font-semibold text-white hover:text-primary-200 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-primary-300" />
                Tổng đài đặt lịch: 1900 6886
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-stone-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#111918]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Brand Identity */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2.5 shrink-0 group"
            >
              <MedCareBrandMark />
              <div className="leading-none">
                <span className="block font-serif text-xl font-bold tracking-tight text-stone-900 dark:text-white group-hover:text-primary-800 dark:group-hover:text-primary-300 transition-colors">
                  MedCare
                </span>
                <span className="hidden sm:block text-[9px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-slate-400 mt-0.5">
                  International Clinic
                </span>
              </div>
            </Link>

            {/* Desktop Role-Based Nav Links */}
            <nav className="hidden md:flex items-center space-x-1 overflow-x-auto no-scrollbar" aria-label="Điều hướng chính">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={navLinkClass}>
                  <Icon className="w-4 h-4 mr-1.5 shrink-0 opacity-80" />
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
                title={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                aria-label="Đổi giao diện sáng/tối"
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {isAuthenticated ? (
                <div className="flex items-center space-x-2.5 pl-1 border-l border-stone-200 dark:border-slate-700">
                  <div className="hidden sm:flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-full bg-primary-800 dark:bg-primary-700 text-white text-xs font-bold flex items-center justify-center tracking-wide">
                      {getInitials(user?.fullName)}
                    </div>
                    <div className="flex flex-col text-left leading-tight">
                      <span className="text-xs font-semibold text-stone-800 dark:text-slate-100 max-w-[140px] truncate">
                        {user?.fullName}
                      </span>
                      <span
                        className={`inline-flex items-center self-start mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-semibold border ${roleBadgeClass}`}
                      >
                        {roleLabel}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="flex items-center"
                    title="Đăng xuất tài khoản"
                  >
                    <LogOut className="w-3.5 h-3.5 sm:mr-1.5" />
                    <span className="hidden lg:inline">Đăng xuất</span>
                  </Button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center space-x-2">
                  <Link to="/login">
                    <Button variant="outline" size="sm">Đăng nhập</Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="primary" size="sm">Đăng ký khám</Button>
                  </Link>
                </div>
              )}

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden p-2 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
                aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-stone-200 dark:border-slate-800 bg-white dark:bg-[#111918] px-4 py-4 space-y-3 shadow-lg">
          {isAuthenticated && (
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-primary-800 text-white text-xs font-bold flex items-center justify-center">
                  {getInitials(user?.fullName)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                    {user?.fullName}
                  </p>
                  <span
                    className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[11px] font-semibold border ${roleBadgeClass}`}
                  >
                    {roleLabel}
                  </span>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-3.5 h-3.5 mr-1" /> Đăng xuất
              </Button>
            </div>
          )}

          <nav className="space-y-1" aria-label="Điều hướng di động">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={mobileNavLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon className="w-4 h-4 mr-2.5 opacity-80" /> {label}
              </NavLink>
            ))}
          </nav>

          {!isAuthenticated && (
            <div className="pt-3 border-t border-stone-200 dark:border-slate-800 grid grid-cols-2 gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">Đăng nhập</Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" size="sm" className="w-full">Đăng ký khám</Button>
              </Link>
            </div>
          )}

          <div className="pt-2 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400">
            <span>Tổng đài: 1900 6886</span>
            <span>07:30 – 20:00 (T2 – CN)</span>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
