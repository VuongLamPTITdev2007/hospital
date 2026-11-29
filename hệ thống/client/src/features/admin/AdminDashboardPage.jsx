import React, { useMemo, useState } from 'react';
import { BarChart3, CalendarCheck, DollarSign, Shield, Users } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import AnalyticsFilter from './components/AnalyticsFilter';
import { DashboardEmpty, DashboardError, DashboardLoading } from './components/DashboardState';
import RevenueBySpecialty from './components/RevenueBySpecialty';
import StatsCard from './components/StatsCard';
import UserManagementTab from './components/UserManagementTab';

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCurrentMonthFilters = () => {
  const now = new Date();
  return {
    from: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: formatDate(now)
  };
};

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const initialFilters = getCurrentMonthFilters();
  const [formFilters, setFormFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [validationError, setValidationError] = useState('');

  const analyticsUrl = useMemo(() => {
    const query = new URLSearchParams(appliedFilters).toString();
    return `/admin/analytics?${query}`;
  }, [appliedFilters]);

  const { data, loading, error, refetch } = useFetch(analyticsUrl);
  const analytics = data?.data;

  const handleApplyFilters = (event) => {
    event.preventDefault();
    if (!formFilters.from || !formFilters.to || formFilters.from > formFilters.to) {
      setValidationError('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');
      return;
    }

    setValidationError('');
    setAppliedFilters({ ...formFilters });
  };

  const handleResetFilters = () => {
    const currentMonthFilters = getCurrentMonthFilters();
    setFormFilters(currentMonthFilters);
    setAppliedFilters(currentMonthFilters);
    setValidationError('');
  };

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-slate-800 rounded-2xl border border-stone-200 dark:border-slate-700 p-6 shadow-sm">
        <span className="inline-block px-3 py-1 bg-primary-50 text-primary-800 border border-primary-200 dark:bg-primary-950 dark:text-primary-200 dark:border-primary-800 rounded-md text-xs font-semibold mb-2.5">
          Cổng Quản Trị Điều Hành
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-slate-100">
          Bảng Điều Khiển Quản Trị &amp; Báo Cáo Vận Hành
        </h1>
        <p className="text-sm text-stone-500 dark:text-slate-400 mt-1.5 max-w-3xl">
          Theo dõi hiệu quả thăm khám, thống kê doanh thu dịch vụ dự kiến theo từng chuyên khoa và quản lý tài khoản nhân sự toàn hệ thống phòng khám MedCare.
        </p>
      </section>

      <nav aria-label="Chức năng quản trị" className="inline-flex flex-wrap gap-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'analytics'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Thống kê &amp; Báo cáo
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('accounts')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'accounts'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <Users className="w-4 h-4" /> Quản lý nhân sự và tài khoản
        </button>
      </nav>

      {activeTab === 'analytics' ? (
        <>
          <AnalyticsFilter
            from={formFilters.from}
            to={formFilters.to}
            error={validationError}
            onFromChange={(from) => setFormFilters((current) => ({ ...current, from }))}
            onToChange={(to) => setFormFilters((current) => ({ ...current, to }))}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
          />

          {loading && <DashboardLoading />}
          {!loading && error && <DashboardError message={error} onRetry={refetch} />}
          {!loading && !error && analytics && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard label="Doanh thu dịch vụ dự kiến" value={`${analytics.summary.paidRevenue.toLocaleString('vi-VN')} đ`} helper={`Từ ${analytics.filters.from} đến ${analytics.filters.to}`} icon={DollarSign} tone="emerald" />
                <StatsCard label="Ca khám hoàn tất" value={`${analytics.summary.completedAppointments} ca`} helper="Lịch khám có trạng thái hoàn tất" icon={CalendarCheck} tone="primary" />
                <StatsCard label="Bệnh nhân đã đăng ký" value={`${analytics.summary.patientCount} người`} helper={`${analytics.usersByRole.patient} tài khoản bệnh nhân`} icon={Users} tone="sky" />
                <StatsCard label="Bác sĩ & Dược sĩ" value={`${analytics.summary.staffCount} nhân sự`} helper={`Bao gồm ${analytics.usersByRole.admin} quản trị viên`} icon={Shield} tone="purple" />
              </div>
              {analytics.revenueBySpecialty.length > 0 ? <RevenueBySpecialty items={analytics.revenueBySpecialty} /> : <DashboardEmpty />}
            </>
          )}
        </>
      ) : (
        <UserManagementTab onDataChanged={refetch} />
      )}
    </div>
  );
};

export default AdminDashboardPage;
