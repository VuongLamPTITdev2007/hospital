import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import { ArrowLeft, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#131C1B] border border-stone-200 dark:border-slate-800 p-8 sm:p-10 shadow-sm space-y-5">
        <p className="font-serif text-5xl font-bold text-primary-800 dark:text-primary-400">404</p>
        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold text-stone-900 dark:text-white">
            Không tìm thấy trang yêu cầu
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400 leading-relaxed">
            Đường dẫn bạn truy cập không tồn tại trên hệ thống Phòng khám Đa khoa MedCare hoặc đã được thay đổi.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link to="/">
            <Button variant="primary" size="md">
              <Home className="w-4 h-4 mr-2" /> Về trang chủ
            </Button>
          </Link>
          <Link to="/doctors">
            <Button variant="outline" size="md">
              <ArrowLeft className="w-4 h-4 mr-2" /> Xem đội ngũ bác sĩ
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
