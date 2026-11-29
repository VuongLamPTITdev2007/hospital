import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { resetBooking } from '../../store/slices/bookingSlice';
import { useAuth } from '../../context/AuthContext';
import { isStaffRole, getRoleLabel } from '../../utils/roleConfig';
import BookingStepWizard from './BookingStepWizard';
import DoctorSlotSelector from './DoctorSlotSelector';
import PatientInfoForm from './PatientInfoForm';
import HoldPaymentStep from './HoldPaymentStep';
import BookingConfirmationPass from './BookingConfirmationPass';
import MyAppointmentsTab from './MyAppointmentsTab';
import { CalendarCheck, History, Info } from 'lucide-react';

const BookingPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const { step, holdingInfo } = useSelector((state) => state.booking);
  const [activeTab, setActiveTab] = useState(() =>
    searchParams.get('tab') === 'history' ? 'history' : 'booking'
  );
  const demoPayment = holdingInfo?.paymentMode === 'demo';
  const staffUser = isAuthenticated && isStaffRole(user?.role);

  useEffect(() => {
    const requestedTab = searchParams.get('tab');
    if (requestedTab === 'history') {
      setActiveTab('history');
    } else if (requestedTab === 'booking') {
      setActiveTab('booking');
    }
  }, [searchParams]);

  useEffect(() => {
    if (step === 3 && holdingInfo?.paymentMode === 'demo') setActiveTab('booking');
  }, [step, holdingInfo]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (searchParams.get('tab')) {
      setSearchParams(tab === 'history' ? { tab: 'history' } : {}, { replace: true });
    }
    if (tab === 'booking' && step === 4) {
      dispatch(resetBooking());
    }
  };

  return (
    <div className="space-y-6">
      {staffUser && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <span>
            Bạn đang đăng nhập bằng tài khoản nội bộ (<strong>{getRoleLabel(user?.role)}</strong>). Chức năng đặt lịch khám trực tuyến được thiết kế cho tài khoản Bệnh nhân.
          </span>
        </div>
      )}

      {/* Banner Đặt Lịch Khám Bệnh */}
      <div className="bg-primary-900 dark:bg-[#082420] border border-primary-800 rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-200">
              <span>Phòng Khám Đa Khoa MedCare</span>
              <span className="text-primary-500">·</span>
              <span className="text-emerald-300">Đặt lịch trực tuyến 24/7</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold">
              Đặt Lịch Khám &amp; Chăm Sóc Sức Khỏe
            </h1>
            <p className="text-primary-100/90 max-w-2xl text-xs sm:text-sm leading-relaxed">
              Chủ động chọn bác sĩ chuyên khoa và khung giờ khám phù hợp với lịch trình của bạn. Đặt hẹn nhanh chóng, giữ chỗ tức thì và nhận phiếu khám điện tử mà không cần xếp hàng chờ đợi.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-white/10 border border-white/15 p-1 rounded-xl self-start md:self-center shrink-0">
            <button
              onClick={() => handleTabChange('booking')}
              className={`flex items-center px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'booking'
                  ? 'bg-[#F7F6F2] text-primary-900 shadow-sm'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <CalendarCheck className="w-4 h-4 mr-1.5" /> Đặt lịch mới
            </button>
            <button
              onClick={() => handleTabChange('history')}
              className={`flex items-center px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-[#F7F6F2] text-primary-900 shadow-sm'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <History className="w-4 h-4 mr-1.5" /> Lịch hẹn của tôi
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'booking' ? (
        <div className="space-y-6">
          {/* Multi-step Stepper */}
          <BookingStepWizard currentStep={step} demoPayment={demoPayment} />

          {/* Step 1: Chọn Bác sĩ, Ngày & Khung giờ Slot */}
          {step === 1 && <DoctorSlotSelector />}

          {/* Step 2: Form thông tin người khám */}
          {step === 2 && <PatientInfoForm />}

          {/* Step 3: Giữ chỗ 5 phút & Thanh toán cọc VietQR */}
          {step === 3 && <HoldPaymentStep key={demoPayment ? holdingInfo.appointmentId : 'manual'} />}

          {/* Step 4: Phiếu xác nhận đặt lịch & E-Ticket Pass */}
          {step === 4 && (
            <BookingConfirmationPass onGoToMyAppointments={() => setActiveTab('history')} />
          )}
        </div>
      ) : (
        <MyAppointmentsTab
          onContinueHold={() => setActiveTab('booking')}
          onStartBookingNew={() => {
            setActiveTab('booking');
            dispatch(resetBooking());
          }}
        />
      )}
    </div>
  );
};

export default BookingPage;
