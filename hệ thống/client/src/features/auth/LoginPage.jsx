import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosClient from '../../api/axiosClient';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { ShieldCheck, CalendarCheck, FileText, Phone, Eye, EyeOff } from 'lucide-react';
import { ROLE_HOME_PATH } from '../../utils/roleConfig';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axiosClient.post('/auth/login', { email, password });
      if (res.success) {
        login(res.user, res.token);
        const destination = ROLE_HOME_PATH[res.user?.role] || '/';
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Thông tin đăng nhập chưa chính xác. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto my-6 sm:my-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C1B] shadow-[0_12px_36px_rgba(6,46,41,0.08)]">
        {/* Left Clinical Editorial Panel */}
        <aside className="lg:col-span-5 bg-primary-900 dark:bg-[#07221E] text-white p-8 sm:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-200">
              <span className="w-6 h-px bg-primary-400" />
              <span>MedCare International Clinic</span>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Truy cập hồ sơ y tế &amp; cổng làm việc trực tuyến
              </h2>
              <p className="text-xs sm:text-sm text-primary-100/80 leading-relaxed">
                Hệ thống tự động đưa bạn đến đúng không gian phù hợp — theo dõi lịch khám đối với bệnh nhân, hoặc bàn làm việc chuyên môn đối với đội ngũ bác sĩ, dược sĩ và quản trị.
              </p>
            </div>

            <ul className="space-y-3.5 pt-2 text-xs text-primary-100/90">
              <li className="flex items-start space-x-3">
                <CalendarCheck className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Đặt lịch, theo dõi mã phiếu hẹn và nhận nhắc lịch khám chính xác.</span>
              </li>
              <li className="flex items-start space-x-3">
                <FileText className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Lưu trữ lịch sử thăm khám, đơn thuốc và kết quả chẩn đoán xuyên suốt.</span>
              </li>
              <li className="flex items-start space-x-3">
                <ShieldCheck className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Phân quyền bảo mật riêng biệt giữa Bệnh nhân, Bác sĩ, Dược sĩ và Quản trị.</span>
              </li>
            </ul>
          </div>

          <div className="pt-8 mt-8 border-t border-primary-800 flex items-center justify-between text-xs text-primary-200/80">
            <span className="inline-flex items-center">
              <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-300" /> Hỗ trợ: 1900 6886
            </span>
            <span>07:30 – 20:00</span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="space-y-1.5 mb-7">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white">
                Đăng nhập hệ thống
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400">
                Nhập địa chỉ email và mật khẩu tài khoản MedCare của bạn.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 mb-5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-medium border border-red-200 dark:border-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Địa chỉ Email"
                type="email"
                placeholder="hoten@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <div className="relative">
                <Input
                  label="Mật khẩu"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Nhập mật khẩu của bạn"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-[34px] text-stone-400 hover:text-stone-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
                Đăng nhập
              </Button>
            </form>

            <div className="mt-7 pt-5 border-t border-stone-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
              <span>Bạn là bệnh nhân mới tại MedCare?</span>
              <Link
                to="/register"
                className="font-semibold text-primary-700 dark:text-primary-300 hover:underline"
              >
                Tạo tài khoản bệnh nhân
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
