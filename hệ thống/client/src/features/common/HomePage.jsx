import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Search,
  ArrowRight,
  Calendar,
  Stethoscope,
  Activity,
  Pill,
  MessageSquare,
  Shield,
  Star,
  Hospital,
  Phone,
  Clock,
  CheckCircle2,
  ClipboardList,
  Users,
  BarChart3,
  History
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { selectDoctor } from '../../store/slices/bookingSlice';
import Button from '../../components/common/Button';
import {
  getRoleLabel,
  isStaffRole,
  ROLE_BADGE_STYLES,
  ROLE_HOME_PATH
} from '../../utils/roleConfig';

const SPECIALTY_DIRECTORY = [
  { code: '01', name: 'Tim mạch', scope: 'Tăng huyết áp, mạch vành, rối loạn nhịp tim' },
  { code: '02', name: 'Tiêu hóa - Gan mật', scope: 'Nội soi dạ dày, đại tràng, viêm gan & gan mật' },
  { code: '03', name: 'Nhi khoa', scope: 'Khám tổng quát, hô hấp, dinh dưỡng & tiêm chủng' },
  { code: '04', name: 'Da liễu', scope: 'Viêm da cơ địa, mụn trứng cá & chăm sóc da y khoa' },
  { code: '05', name: 'Sản phụ khoa', scope: 'Theo dõi thai kỳ, siêu âm & khám phụ khoa định kỳ' },
  { code: '06', name: 'Hô hấp - Phổi', scope: 'Hen phế quản, COPD, viêm phổi & tầm soát hô hấp' },
  { code: '07', name: 'Cơ Xương Khớp', scope: 'Thoái hóa khớp, thoát vị đĩa đệm & chấn thương' },
  { code: '08', name: 'Thần kinh', scope: 'Đau đầu mãn tính, rối loạn giấc ngủ & tiền đình' }
];

const PATIENT_JOURNEY = [
  {
    step: '01',
    title: 'Chọn bác sĩ & khung giờ',
    desc: 'Tra cứu học hàm, cơ sở công tác, chi phí khám minh bạch và lựa chọn ca khám 30 phút phù hợp lịch cá nhân.'
  },
  {
    step: '02',
    title: 'Xác nhận lịch hẹn trực tuyến',
    desc: 'Cung cấp triệu chứng ban đầu và xác nhận giữ chỗ tức thì để nhận mã phiếu hẹn điện tử qua hệ thống.'
  },
  {
    step: '03',
    title: 'Thăm khám đúng giờ',
    desc: 'Xuất trình mã phiếu khám tại quầy lễ tân MedCare, vào phòng khám đúng khung giờ đã đặt mà không cần xếp hàng.'
  },
  {
    step: '04',
    title: 'Hồ sơ & chăm sóc sau khám',
    desc: 'Kết quả chẩn đoán và đơn thuốc được lưu trữ điện tử rõ ràng, thuận tiện theo dõi tái khám và hỏi đáp bác sĩ.'
  }
];

const FALLBACK_FEATURED_DOCTORS = [
  {
    _id: 'doc_lanhieu',
    degree: 'Phó Giáo sư, Tiến sĩ, Bác sĩ Cao cấp',
    hospital: 'Bệnh viện Đại học Y Hà Nội',
    consultationFee: 450000,
    experienceYears: 25,
    averageRating: 5.0,
    reviewCount: 215,
    userId: {
      fullName: 'PGS.TS.BS. Nguyễn Lân Hiếu',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80'
    },
    specialtyId: { name: 'Tim mạch' }
  },
  {
    _id: 'doc_vanlong',
    degree: 'Giáo sư, Tiến sĩ, Thầy thuốc Nhân dân',
    hospital: 'Bệnh viện Bạch Mai & ĐH Y Hà Nội',
    consultationFee: 500000,
    experienceYears: 32,
    averageRating: 4.9,
    reviewCount: 184,
    userId: {
      fullName: 'GS.TS.BS. Đào Văn Long',
      avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80'
    },
    specialtyId: { name: 'Tiêu hóa - Gan mật' }
  },
  {
    _id: 'doc_minhdien',
    degree: 'Phó Giáo sư, Tiến sĩ, Bác sĩ Nhi khoa',
    hospital: 'Bệnh viện Nhi Trung ương',
    consultationFee: 400000,
    experienceYears: 28,
    averageRating: 4.9,
    reviewCount: 162,
    userId: {
      fullName: 'PGS.TS.BS. Trần Minh Điển',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'
    },
    specialtyId: { name: 'Nhi khoa' }
  }
];

const STAFF_WORKSPACE_CONFIG = {
  doctor: {
    eyebrow: 'Cổng Chuyên Môn Bác Sĩ',
    subtitle: 'Quản lý lịch tiếp nhận bệnh nhân trong ngày, lập bệnh án điện tử, kê đơn thuốc và hỗ trợ giải đáp y khoa.',
    primaryActionLabel: 'Mở Bàn Khám Bệnh',
    cards: [
      {
        title: 'Bàn khám bệnh & Hàng đợi',
        desc: 'Theo dõi danh sách bệnh nhân chờ khám theo ca, tiếp nhận ca khám và cập nhật hồ sơ bệnh án điện tử.',
        to: '/examination',
        cta: 'Vào bàn khám',
        icon: Activity
      },
      {
        title: 'Kê đơn thuốc trực tuyến',
        desc: 'Lập đơn thuốc gắn trực tiếp với hồ sơ khám, kiểm tra tồn kho thuốc thực tế và in đơn cho bệnh nhân.',
        to: '/pharmacy?tab=prescribe',
        cta: 'Kê đơn ngay',
        icon: Pill
      },
      {
        title: 'Giải đáp y khoa cộng đồng',
        desc: 'Tư vấn chuyên môn cho các câu hỏi sức khỏe mới gửi từ bệnh nhân với huy hiệu xác thực Bác sĩ.',
        to: '/community',
        cta: 'Xem câu hỏi',
        icon: MessageSquare
      },
      {
        title: 'Danh bạ Bác sĩ chuyên khoa',
        desc: 'Tra cứu thông tin chuyên môn và lịch làm việc theo tuần của đội ngũ chuyên gia tại MedCare.',
        to: '/doctors',
        cta: 'Xem danh bạ',
        icon: Stethoscope
      }
    ]
  },
  pharmacist: {
    eyebrow: 'Cổng Nghiệp Vụ Dược Lâm Sàng',
    subtitle: 'Kiểm soát danh mục tồn kho thuốc, cảnh báo thuốc sắp hết và duyệt xuất kho theo đơn kê của bác sĩ.',
    primaryActionLabel: 'Mở Kho Dược & Cấp Phát',
    cards: [
      {
        title: 'Quản lý Kho thuốc phòng khám',
        desc: 'Tra cứu danh mục thuốc, cập nhật số lượng nhập kho, đơn giá và theo dõi cảnh báo tồn kho thấp.',
        to: '/pharmacy?tab=inventory',
        cta: 'Mở kho thuốc',
        icon: Pill
      },
      {
        title: 'Duyệt & Xuất đơn thuốc',
        desc: 'Kiểm tra các đơn thuốc chờ cấp phát, xác nhận xuất kho tự động trừ tồn và in phiếu thuốc cho bệnh nhân.',
        to: '/pharmacy?tab=prescriptions',
        cta: 'Xem đơn chờ duyệt',
        icon: ClipboardList
      },
      {
        title: 'Hỏi đáp sức khỏe',
        desc: 'Theo dõi diễn đàn tư vấn y tế và các phản hồi thực tế về chất lượng dịch vụ phòng khám.',
        to: '/community',
        cta: 'Mở diễn đàn',
        icon: MessageSquare
      },
      {
        title: 'Danh bạ Bác sĩ kê đơn',
        desc: 'Tra cứu nhanh thông tin chuyên khoa và lịch trực của đội ngũ bác sĩ trong hệ thống.',
        to: '/doctors',
        cta: 'Xem danh bạ',
        icon: Stethoscope
      }
    ]
  },
  admin: {
    eyebrow: 'Cổng Quản Trị Điều Hành MedCare',
    subtitle: 'Giám sát hoạt động thăm khám, thống kê doanh thu theo chuyên khoa và quản lý tài khoản nhân sự toàn hệ thống.',
    primaryActionLabel: 'Mở Bảng Điều Khiển Quản Trị',
    cards: [
      {
        title: 'Thống kê & Báo cáo vận hành',
        desc: 'Theo dõi tổng số ca khám hoàn tất, doanh thu dịch vụ dự kiến theo từng chuyên khoa và kỳ báo cáo.',
        to: '/admin',
        cta: 'Xem báo cáo',
        icon: BarChart3
      },
      {
        title: 'Quản lý Nhân sự & Tài khoản',
        desc: 'Phân quyền vai trò Bác sĩ, Dược sĩ, Quản trị viên và kiểm soát trạng thái hoạt động tài khoản.',
        to: '/admin',
        cta: 'Quản trị nhân sự',
        icon: Users
      },
      {
        title: 'Giám sát Bàn khám bệnh',
        desc: 'Theo dõi lưu lượng bệnh nhân theo ca khám và tiến độ hoàn tất hồ sơ khám chữa bệnh.',
        to: '/examination',
        cta: 'Xem bàn khám',
        icon: Activity
      },
      {
        title: 'Giám sát Kho dược & Đơn thuốc',
        desc: 'Kiểm soát danh mục tồn kho dược phẩm, cảnh báo thiếu thuốc và trạng thái duyệt cấp phát.',
        to: '/pharmacy',
        cta: 'Xem kho dược',
        icon: Pill
      },
      {
        title: 'Danh bạ Chuyên gia công khai',
        desc: 'Kiểm tra hồ sơ hiển thị, mức phí khám và đánh giá thực tế của đội ngũ bác sĩ MedCare.',
        to: '/doctors',
        cta: 'Xem danh bạ',
        icon: Stethoscope
      },
      {
        title: 'Hỏi đáp & Phản hồi bệnh nhân',
        desc: 'Theo dõi chất lượng tương tác giữa bác sĩ và bệnh nhân cùng đánh giá sau mỗi lượt khám.',
        to: '/community',
        cta: 'Mở cộng đồng',
        icon: Shield
      }
    ]
  }
};

const StaffPortalHome = ({ user }) => {
  const role = user?.role;
  const config = STAFF_WORKSPACE_CONFIG[role] || STAFF_WORKSPACE_CONFIG.doctor;
  const roleLabel = getRoleLabel(role);
  const badgeStyle = ROLE_BADGE_STYLES[role] || '';
  const primaryPath = ROLE_HOME_PATH[role] || '/';

  const todayFormatted = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date());

  return (
    <div className="space-y-8">
      {/* Staff Welcome Header */}
      <section className="rounded-2xl bg-white dark:bg-[#131C1B] border border-stone-200 dark:border-slate-800 p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="uppercase tracking-[0.16em] font-semibold text-primary-700 dark:text-primary-300">
                {config.eyebrow}
              </span>
              <span className="text-stone-300 dark:text-slate-700">·</span>
              <span className="text-stone-500 dark:text-slate-400 capitalize">{todayFormatted}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white tracking-tight">
                Xin chào, {user?.fullName}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${badgeStyle}`}>
                {roleLabel}
              </span>
            </div>

            <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              {config.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to={primaryPath}>
              <Button variant="primary" size="lg">
                {config.primaryActionLabel} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Role-Permitted Workspace Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-white">
              Chức năng theo phân quyền của bạn
            </h2>
            <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
              Hệ thống chỉ hiển thị các khu vực nghiệp vụ thuộc phạm vi tài khoản {roleLabel.toLowerCase()}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {config.cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={`${card.to}-${card.title}`}
                to={card.to}
                className="group bg-white dark:bg-[#131C1B] rounded-2xl border border-stone-200 dark:border-slate-800 hover:border-primary-500 dark:hover:border-primary-600 p-6 transition-all duration-200 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950/80 border border-primary-100 dark:border-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-slate-100 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-stone-100 dark:border-slate-800 inline-flex items-center text-xs font-semibold text-primary-700 dark:text-primary-300">
                  {card.cta}
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Internal Clinic Support Strip */}
      <section className="rounded-2xl bg-[#EFECE4]/80 dark:bg-[#141E1D] border border-stone-200/90 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-600 dark:text-slate-300">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-primary-700 dark:text-primary-400 shrink-0" />
          <span>Khung giờ tiếp nhận khám toàn phòng khám: <strong>07:30 – 20:00</strong> (Thứ 2 – Chủ Nhật)</span>
        </div>
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-primary-700 dark:text-primary-400 shrink-0" />
          <span>Điều phối nội bộ &amp; Lễ tân: <strong>1900 6886 (Nhánh 108)</strong></span>
        </div>
      </section>
    </div>
  );
};

const HomePage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [heroQuery, setHeroQuery] = useState('');
  const [featuredDoctors, setFeaturedDoctors] = useState(FALLBACK_FEATURED_DOCTORS);

  const staffUser = isAuthenticated && isStaffRole(user?.role);

  useEffect(() => {
    if (staffUser) return;
    let mounted = true;

    const loadFeaturedDoctors = async () => {
      try {
        const res = await axiosClient.get('/doctors', {
          params: { sortBy: 'rating_desc', limit: 3, page: 1 }
        });
        if (mounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setFeaturedDoctors(res.data.slice(0, 3));
        }
      } catch (err) {
        // Giữ dữ liệu bác sĩ tiêu biểu mặc định khi kết nối chậm
      }
    };

    loadFeaturedDoctors();
    return () => {
      mounted = false;
    };
  }, [staffUser]);

  if (staffUser) {
    return <StaffPortalHome user={user} />;
  }

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      navigate(`/doctors?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/doctors');
    }
  };

  const handleBookDoctor = (doctor) => {
    dispatch(selectDoctor(doctor));
    navigate('/booking');
  };

  return (
    <div className="space-y-16">
      {/* Patient Quick Bar (visible only when logged in as patient) */}
      {isAuthenticated && user?.role === 'patient' && (
        <section className="rounded-2xl bg-white dark:bg-[#131C1B] border border-primary-200/80 dark:border-primary-900/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center space-x-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-white">
                Xin chào, {user.fullName}
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Quản lý lịch hẹn, hồ sơ thăm khám và đặt lịch nhanh với chuyên gia MedCare.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link to="/booking">
              <Button variant="primary" size="sm">
                <Calendar className="w-3.5 h-3.5 mr-1.5" /> Đặt lịch khám mới
              </Button>
            </Link>
            <Link to="/booking?tab=history">
              <Button variant="outline" size="sm">
                <History className="w-3.5 h-3.5 mr-1.5" /> Lịch hẹn của tôi
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Editorial Asymmetric Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-800 dark:text-primary-300">
            <span className="w-8 h-px bg-primary-700 dark:bg-primary-400" />
            <span>Phòng khám Đa khoa Quốc tế · Hà Nội</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 dark:text-white leading-[1.16] tracking-tight">
            Chăm sóc y khoa chuẩn mực từ đội ngũ chuyên gia tuyến Trung ương.
          </h1>

          <p className="text-sm sm:text-base text-stone-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Chủ động đặt lịch khám trực tiếp với Giáo sư, Phó Giáo sư và Bác sĩ đầu ngành từ Bệnh viện Bạch Mai, Đại học Y Hà Nội, Việt Đức và Nhi Trung ương — không xếp hàng chờ đợi, minh bạch chi phí ngay từ bước đầu.
          </p>

          {/* Integrated Search Form */}
          <form
            onSubmit={handleHeroSearch}
            className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white dark:bg-[#131C1B] border border-stone-200/90 dark:border-slate-700 shadow-[0_6px_24px_rgba(15,23,42,0.06)]"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Tìm theo tên bác sĩ, chuyên khoa hoặc bệnh viện..."
                aria-label="Tìm bác sĩ hoặc chuyên khoa"
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-transparent text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="md" className="sm:px-6 rounded-xl">
              Tìm bác sĩ <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>

          {/* Subtle Quick Search Links */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
            <span>Tìm kiếm phổ biến:</span>
            {['Tim mạch', 'Tiêu hóa - Gan mật', 'Nhi khoa', 'Da liễu'].map((spec) => (
              <Link
                key={spec}
                to={`/doctors?specialty=${encodeURIComponent(spec)}`}
                className="px-2.5 py-1 rounded-md bg-stone-200/60 dark:bg-slate-800 hover:bg-primary-50 hover:text-primary-800 dark:hover:bg-primary-950 dark:hover:text-primary-200 transition-colors font-medium"
              >
                {spec}
              </Link>
            ))}
          </div>

          {/* Clinical Credentials Metrics */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-stone-200 dark:border-slate-800 max-w-xl">
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-primary-800 dark:text-primary-300">
                08+
              </p>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                Chuyên khoa đầu ngành
              </p>
            </div>
            <div className="border-l border-stone-200 dark:border-slate-800 pl-4">
              <p className="font-serif text-2xl sm:text-3xl font-bold text-primary-800 dark:text-primary-300">
                30 phút
              </p>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                Thời lượng mỗi ca khám
              </p>
            </div>
            <div className="border-l border-stone-200 dark:border-slate-800 pl-4">
              <p className="font-serif text-2xl sm:text-3xl font-bold text-primary-800 dark:text-primary-300">
                T2 – CN
              </p>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                Tiếp nhận 07:30 – 20:00
              </p>
            </div>
          </div>
        </div>

        {/* Right Editorial Visual Column */}
        <div className="lg:col-span-5">
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-stone-200 dark:border-slate-800 bg-stone-200 dark:bg-slate-800 aspect-[4/4.6] shadow-[0_18px_40px_rgba(6,46,41,0.10)]">
              <img
                src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=85"
                alt="Không gian thăm khám chuyên khoa tại Phòng khám Quốc tế MedCare"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Grounded Clinical Appointment Card */}
            <div className="sm:absolute sm:-bottom-5 sm:-left-6 sm:right-6 mt-4 sm:mt-0 rounded-xl bg-white/95 dark:bg-[#131C1B]/95 backdrop-blur-md border border-stone-200 dark:border-slate-700 p-4 shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
                    Đang mở đặt lịch trực tuyến hôm nay
                  </div>
                  <p className="text-xs font-semibold text-stone-900 dark:text-slate-100">
                    Nhận phiếu khám điện tử &amp; giữ khung giờ ngay
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-slate-400">
                    Số 1 Tôn Thất Tùng, Đống Đa, Hà Nội
                  </p>
                </div>
                <Link to="/booking" className="shrink-0">
                  <Button variant="primary" size="sm">
                    Đặt lịch
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Specialists Section */}
      <section className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-700 dark:text-primary-400">
              Đội ngũ Chuyên gia
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mt-1">
              Bác sĩ tiêu biểu tại MedCare Hà Nội
            </h2>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center text-xs font-semibold text-primary-800 dark:text-primary-300 hover:underline"
          >
            Xem toàn bộ đội ngũ bác sĩ <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredDoctors.map((doc) => (
            <article
              key={doc._id}
              className="group bg-white dark:bg-[#131C1B] rounded-2xl border border-stone-200/90 dark:border-slate-800 hover:border-primary-400 dark:hover:border-primary-700 p-5 transition-all duration-200 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-md"
            >
              <div>
                <div className="flex items-start space-x-3.5">
                  <img
                    src={
                      doc.userId?.avatar ||
                      'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=350&q=80'
                    }
                    alt={doc.userId?.fullName}
                    className="w-16 h-16 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block text-[11px] font-semibold text-primary-800 dark:text-primary-300 bg-primary-50 dark:bg-primary-950/70 px-2 py-0.5 rounded">
                      {doc.specialtyId?.name || 'Đa khoa'}
                    </span>
                    <h3 className="text-sm font-bold text-stone-900 dark:text-white mt-1 truncate">
                      {doc.userId?.fullName}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">
                      {doc.degree}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-stone-600 dark:text-slate-400">
                  <p className="flex items-center truncate">
                    <Hospital className="w-3.5 h-3.5 mr-1.5 text-primary-700 dark:text-primary-400 shrink-0" />
                    <span className="truncate">{doc.hospital}</span>
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-slate-800">
                    <span className="inline-flex items-center font-semibold text-amber-600 dark:text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
                      {doc.averageRating || 5.0}
                      <span className="text-stone-400 font-normal ml-1">
                        ({doc.reviewCount || 0} lượt)
                      </span>
                    </span>
                    <span className="font-bold text-primary-800 dark:text-primary-300">
                      {(doc.consultationFee || 350000).toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link to={`/doctors/${doc._id}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Xem hồ sơ
                  </Button>
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleBookDoctor(doc)}
                  className="w-full"
                >
                  Đặt lịch
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Specialty Directory */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-700 dark:text-primary-400">
              Danh mục chuyên khoa
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mt-1">
              Chuyên khoa khám &amp; điều trị
            </h2>
          </div>
          <p className="text-xs text-stone-500 dark:text-slate-400 max-w-md">
            Chọn đúng chuyên khoa để xem danh sách bác sĩ đang mở lịch khám trong tuần.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPECIALTY_DIRECTORY.map((item) => (
            <Link
              key={item.name}
              to={`/doctors?specialty=${encodeURIComponent(item.name)}`}
              className="group bg-white dark:bg-[#131C1B] rounded-xl border border-stone-200/90 dark:border-slate-800 hover:border-primary-600 dark:hover:border-primary-500 p-5 transition-all duration-150 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xs font-semibold text-stone-400 dark:text-slate-500">
                    {item.code}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600 group-hover:text-primary-700 dark:group-hover:text-primary-300 group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100 mt-3 group-hover:text-primary-800 dark:group-hover:text-primary-300 transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-stone-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {item.scope}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial 4-Step Patient Journey */}
      <section className="rounded-2xl bg-[#EFECE4]/80 dark:bg-[#131C1B] border border-stone-200/90 dark:border-slate-800 p-7 sm:p-10 space-y-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-800 dark:text-primary-300">
            Quy trình khám bệnh tinh gọn
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white mt-1.5">
            Trải nghiệm đi khám chủ động chỉ với 4 bước
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PATIENT_JOURNEY.map((item) => (
            <div key={item.step} className="pt-4 border-t border-stone-300 dark:border-slate-700 space-y-2">
              <span className="font-serif text-2xl font-semibold text-primary-800/80 dark:text-primary-400">
                {item.step}
              </span>
              <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clinical Commitment & Direct CTA */}
      <section className="rounded-2xl bg-primary-900 dark:bg-[#082420] text-white p-7 sm:p-10 border border-primary-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
              Cần đặt lịch khám sớm hoặc tư vấn chọn chuyên khoa phù hợp?
            </h2>
            <p className="text-xs sm:text-sm text-primary-100/85 leading-relaxed">
              Đội ngũ bác sĩ và tổng đài y tế MedCare luôn sẵn sàng đồng hành cùng sức khỏe của bạn và gia đình tất cả các ngày trong tuần.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-primary-200">
              <span className="inline-flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-300" /> Chi phí niêm yết rõ ràng
              </span>
              <span className="inline-flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-300" /> Bảo mật hồ sơ sức khỏe
              </span>
              <span className="inline-flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-300" /> Hỗ trợ hỏi đáp sau khám
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/booking">
              <button
                type="button"
                className="inline-flex items-center px-6 py-3 rounded-lg bg-[#F7F6F2] hover:bg-white text-primary-900 text-sm font-bold transition-colors shadow-sm"
              >
                <Calendar className="w-4 h-4 mr-2" /> Đặt lịch khám ngay
              </button>
            </Link>
            <Link to="/community">
              <button
                type="button"
                className="inline-flex items-center px-5 py-3 rounded-lg border border-primary-600 hover:bg-primary-800 text-white text-sm font-semibold transition-colors"
              >
                <MessageSquare className="w-4 h-4 mr-2" /> Hỏi bác sĩ trực tuyến
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
