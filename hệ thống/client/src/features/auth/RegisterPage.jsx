import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosClient from '../../api/axiosClient';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { CheckCircle2, Phone, Eye, EyeOff } from 'lucide-react';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axiosClient.post('/auth/register', {
        fullName,
        email,
        password,
        phone,
        role: 'patient'
      });
      if (res.success) {
        login(res.user, res.token);
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Không thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.');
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
              <span>Hồ sơ sức khỏe điện tử</span>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Đăng ký tài khoản bệnh nhân MedCare
              </h2>
              <p className="text-xs sm:text-sm text-primary-100/80 leading-relaxed">
                Chỉ mất chưa đầy 1 phút để tạo hồ sơ cá nhân, đặt lịch trực tiếp với các chuyên gia đầu ngành và theo dõi lịch sử khám chữa bệnh trọn đời.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-xs text-primary-100/90">
              <li className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Chủ động chọn bác sĩ và khung giờ khám 30 phút không cần chờ đợi.</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Nhận tư vấn trực tiếp từ đội ngũ bác sĩ chuyên khoa trên diễn đàn sức khỏe.</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Bảo mật tuyệt đối thông tin cá nhân và hồ sơ bệnh án điện tử.</span>
              </li>
            </ul>
          </div>

          <div className="pt-8 mt-8 border-t border-primary-800 flex items-center justify-between text-xs text-primary-200/80">
            <span className="inline-flex items-center">
              <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-300" /> Tổng đài: 1900 6886
            </span>
            <span>Hà Nội</span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="space-y-1.5 mb-6">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white">
                Tạo tài khoản mới
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400">
                Vui lòng nhập chính xác họ tên và số điện thoại để đối chiếu khi đến phòng khám.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 mb-4 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-medium border border-red-200 dark:border-red-900"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <Input
                label="Họ và tên"
                placeholder="Nguyễn Văn An"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
              <Input
                label="Địa chỉ Email"
                type="email"
                placeholder="nguyenvanan@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
              <Input
                label="Số điện thoại liên hệ"
                type="tel"
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
              <div className="relative">
                <Input
                  label="Mật khẩu (tối thiểu 6 ký tự)"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Tạo mật khẩu bảo mật"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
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
                Hoàn tất đăng ký
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-stone-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
              <span>Đã có tài khoản MedCare?</span>
              <Link
                to="/login"
                className="font-semibold text-primary-700 dark:text-primary-300 hover:underline"
              >
                Đăng nhập ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
