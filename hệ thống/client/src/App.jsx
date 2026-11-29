import React from 'react';
import { Routes, Route, Outlet, Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react';
import Navbar from './components/common/Navbar';
import HomePage from './features/common/HomePage';
import NotFoundPage from './features/common/NotFoundPage';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import DoctorListPage from './features/doctors/DoctorListPage';
import DoctorDetailPage from './features/doctors/DoctorDetailPage';
import BookingPage from './features/booking/BookingPage';
import DoctorWorkspacePage from './features/examination/DoctorWorkspacePage';
import PharmacyInventoryPage from './features/pharmacy/PharmacyInventoryPage';
import QnAPage from './features/community/QnAPage';
import AdminDashboardPage from './features/admin/AdminDashboardPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import ChatWidget from './features/chatbot/ChatWidget';
import { useAuth } from './context/AuthContext';
import { getNavItemsForRole } from './utils/roleConfig';

const FEATURED_SPECIALTIES = [
  'Tim mạch',
  'Tiêu hóa - Gan mật',
  'Nhi khoa',
  'Da liễu',
  'Sản phụ khoa',
  'Hô hấp - Phổi'
];

const ClinicFooter = () => {
  const { user, isAuthenticated } = useAuth();
  const quickLinks = getNavItemsForRole(user?.role, isAuthenticated);

  return (
    <footer className="mt-16 border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-[#111918] print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center space-x-2.5">
              <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
                <rect width="36" height="36" rx="8" className="fill-primary-800 dark:fill-primary-600" />
                <path d="M15.5 9h5v6.5H27v5h-6.5V27h-5v-6.5H9v-5h6.5V9z" className="fill-[#F7F6F2]" />
              </svg>
              <div>
                <p className="font-serif text-lg font-bold text-stone-900 dark:text-white leading-none">
                  MedCare
                </p>
                <p className="text-[9px] uppercase tracking-[0.18em] text-stone-500 dark:text-slate-400 mt-0.5">
                  International Clinic
                </p>
              </div>
            </div>
            <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Hệ thống Phòng khám Đa khoa Quốc tế MedCare tại Hà Nội, quy tụ đội ngũ Giáo sư, Phó Giáo sư và Bác sĩ chuyên khoa đầu ngành với quy trình đặt lịch, thăm khám và lưu trữ hồ sơ sức khỏe điện tử khép kín.
            </p>
            <div className="inline-flex items-center text-[11px] font-medium text-primary-800 dark:text-primary-300 bg-primary-50 dark:bg-primary-950/60 px-3 py-1.5 rounded-lg border border-primary-100 dark:border-primary-900">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 shrink-0" />
              Giấy phép hoạt động KCB: 2026/BYT-GPHĐ
            </div>
          </div>

          {/* Specialties Column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-slate-200">
              Chuyên khoa mũi nhọn
            </h3>
            <ul className="space-y-2 text-xs text-stone-600 dark:text-slate-400">
              {FEATURED_SPECIALTIES.map((spec) => (
                <li key={spec}>
                  <Link
                    to={`/doctors?specialty=${encodeURIComponent(spec)}`}
                    className="hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    Chuyên khoa {spec}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Role-Aware Quick Access Column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-slate-200">
              Truy cập nhanh
            </h3>
            <ul className="space-y-2 text-xs text-stone-600 dark:text-slate-400">
              {quickLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {!isAuthenticated && (
                <li>
                  <Link
                    to="/login"
                    className="hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    Cổng đăng nhập nhân sự
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact & Hours Column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-slate-200">
              Liên hệ &amp; Giờ tiếp nhận
            </h3>
            <ul className="space-y-2.5 text-xs text-stone-600 dark:text-slate-400">
              <li className="flex items-start">
                <MapPin className="w-3.5 h-3.5 mr-2 mt-0.5 text-primary-700 dark:text-primary-400 shrink-0" />
                <span>Số 1 Tôn Thất Tùng, Phường Kim Liên, Quận Đống Đa, TP. Hà Nội</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-3.5 h-3.5 mr-2 text-primary-700 dark:text-primary-400 shrink-0" />
                <span>Hotline đặt lịch: <strong className="text-stone-800 dark:text-slate-200">1900 6886</strong></span>
              </li>
              <li className="flex items-center">
                <Mail className="w-3.5 h-3.5 mr-2 text-primary-700 dark:text-primary-400 shrink-0" />
                <span>cskh@medcare.vn</span>
              </li>
              <li className="flex items-start">
                <Clock className="w-3.5 h-3.5 mr-2 mt-0.5 text-primary-700 dark:text-primary-400 shrink-0" />
                <span>07:30 – 20:00 tất cả các ngày trong tuần (kể cả Thứ 7 &amp; Chủ Nhật)</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-200/80 dark:border-slate-800 bg-stone-50/70 dark:bg-[#0D1312]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-slate-400">
          <p>© 2026 Phòng khám Đa khoa Quốc tế MedCare. Bảo lưu mọi quyền.</p>
          <div className="flex items-center space-x-4">
            <span>Bảo mật hồ sơ y tế</span>
            <span>·</span>
            <span>Quy trình khám chữa bệnh</span>
            <span>·</span>
            <span>Hỗ trợ bệnh nhân 24/7</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-[#0D1312]">
      <Navbar />
      <ChatWidget />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <ClinicFooter />
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* Trang công khai & Bệnh nhân */}
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* Danh bạ bác sĩ & Hồ sơ chuyên gia */}
        <Route path="doctors" element={<DoctorListPage />} />
        <Route path="doctors/:id" element={<DoctorDetailPage />} />

        {/* Đặt lịch khám trực tuyến */}
        <Route path="booking" element={<BookingPage />} />

        {/* Cổng chuyên môn Bác sĩ */}
        <Route element={<ProtectedRoute allowedRoles={['doctor', 'admin']} />}>
          <Route path="examination" element={<DoctorWorkspacePage />} />
        </Route>

        {/* Kho dược & Kê đơn thuốc */}
        <Route element={<ProtectedRoute allowedRoles={['doctor', 'pharmacist', 'admin']} />}>
          <Route path="pharmacy" element={<PharmacyInventoryPage />} />
        </Route>

        {/* Hỏi đáp y khoa & Đánh giá */}
        <Route path="community" element={<QnAPage />} />

        {/* Cổng quản trị & Thống kê vận hành */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="admin" element={<AdminDashboardPage />} />
        </Route>

        {/* Trang không tìm thấy */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default App;
