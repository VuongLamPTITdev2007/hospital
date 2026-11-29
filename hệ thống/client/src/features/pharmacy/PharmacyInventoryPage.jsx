import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { Package, Pill, ClipboardList, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import {
  fetchMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  fetchPrescriptions,
  fetchPatients,
  createPrescription,
  dispensePrescription
} from './pharmacyApi';
import MedicineTable from './components/MedicineTable';
import MedicineFormModal from './components/MedicineFormModal';
import PrescriptionBuilder from './components/PrescriptionBuilder';
import PrescriptionList from './components/PrescriptionList';
import PrintablePrescription from './components/PrintablePrescription';

const ROLE_LABELS = {
  admin: 'Quản trị viên',
  doctor: 'Bác sĩ',
  pharmacist: 'Dược sĩ',
  patient: 'Bệnh nhân'
};

const PharmacyInventoryPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const role = user?.role || '';

  const canManageInventory = role === 'pharmacist' || role === 'admin';
  const canPrescribe = role === 'doctor' || role === 'admin';
  const canDispense = role === 'pharmacist' || role === 'admin';
  const canViewStock = role === 'pharmacist' || role === 'doctor' || role === 'admin';

  const requestedTab = searchParams.get('tab') || location.state?.tab || '';
  const initialPatientId = searchParams.get('patientId') || location.state?.patientId || '';
  const initialRecordId =
    searchParams.get('recordId') ||
    location.state?.recordId ||
    location.state?.medicalRecordId ||
    '';

  const [activeTab, setActiveTab] = useState('inventory');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [submittingMedicine, setSubmittingMedicine] = useState(false);
  const [patients, setPatients] = useState([]);

  const [prescriptions, setPrescriptions] = useState([]);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [prescriptionsError, setPrescriptionsError] = useState('');
  const [printingPrescription, setPrintingPrescription] = useState(null);

  const [medicines, setMedicines] = useState([]);
  const [medicinesLoading, setMedicinesLoading] = useState(true);
  const [medicinesError, setMedicinesError] = useState('');
  const [medicineSummary, setMedicineSummary] = useState(null);
  const [prescribeMedicines, setPrescribeMedicines] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('Tất cả');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });

  const debouncedSearch = useDebounce(searchTerm, 400);

  const loadMedicines = useCallback(async () => {
    setMedicinesLoading(true);
    setMedicinesError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (selectedUnit !== 'Tất cả') params.unit = selectedUnit;
      if (canViewStock && onlyLowStock) params.lowStock = 'true';

      const res = await fetchMedicines(params);
      setMedicines(res.data || []);
      setMedicineSummary(res.summary || null);
      setPagination({
        total: res.total ?? (res.data?.length || 0),
        page: res.page || page,
        limit: res.limit || 10,
        totalPages: res.totalPages || 1
      });
    } catch (err) {
      setMedicinesError(err.message || 'Không thể tải danh sách thuốc trong kho!');
    } finally {
      setMedicinesLoading(false);
    }
  }, [page, debouncedSearch, selectedUnit, onlyLowStock, canViewStock]);

  const loadPrescribeMedicines = useCallback(async () => {
    if (!isAuthenticated || !canPrescribe) return;
    try {
      const res = await fetchMedicines({ page: 1, limit: 100 });
      setPrescribeMedicines(res.data || []);
    } catch {
      setPrescribeMedicines([]);
    }
  }, [isAuthenticated, canPrescribe]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedUnit, onlyLowStock]);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  useEffect(() => {
    loadPrescribeMedicines();
  }, [loadPrescribeMedicines]);

  const refetchMedicines = useCallback(async () => {
    await Promise.all([loadMedicines(), loadPrescribeMedicines()]);
  }, [loadMedicines, loadPrescribeMedicines]);

  const loadPrescriptions = async () => {
    if (!isAuthenticated) return;
    setPrescriptionsLoading(true);
    setPrescriptionsError('');
    try {
      const res = await fetchPrescriptions();
      setPrescriptions(res.data || []);
    } catch (err) {
      setPrescriptionsError(err.message || 'Không thể tải danh sách đơn thuốc!');
    } finally {
      setPrescriptionsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadPrescriptions();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !canPrescribe) return;

    const loadPatients = async () => {
      try {
        const res = await fetchPatients();
        setPatients(res.data || []);
      } catch {
        setPatients([]);
      }
    };

    loadPatients();
  }, [isAuthenticated, canPrescribe]);

  const handleOpenAdd = () => {
    setEditingMedicine(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (medicine) => {
    setEditingMedicine(medicine);
    setIsModalOpen(true);
  };

  const handleSaveMedicine = async (payload) => {
    setSubmittingMedicine(true);
    try {
      if (editingMedicine) {
        await updateMedicine(editingMedicine._id, payload);
      } else {
        await createMedicine(payload);
      }
      await refetchMedicines();
    } finally {
      setSubmittingMedicine(false);
    }
  };

  const handleDeleteMedicine = async (medicine) => {
    const confirmed = window.confirm(`Bạn có chắc muốn xóa thuốc "${medicine.name}" khỏi kho?`);
    if (!confirmed) return;

    try {
      await deleteMedicine(medicine._id);
      await refetchMedicines();
    } catch (err) {
      window.alert(err.message || 'Không thể xóa thuốc!');
    }
  };

  const handleCreatePrescription = async (payload) => {
    await createPrescription(payload);
    await loadPrescriptions();
  };

  const handleDispensePrescription = async (id) => {
    await dispensePrescription(id);
    await loadPrescriptions();
    await refetchMedicines();
  };

  const pendingCount = useMemo(
    () => prescriptions.filter((p) => !p.isDispensed).length,
    [prescriptions]
  );

  useEffect(() => {
    if (requestedTab === 'prescribe' && canPrescribe) {
      setActiveTab('prescribe');
    } else if (requestedTab === 'prescriptions' && isAuthenticated) {
      setActiveTab('prescriptions');
    } else if (requestedTab === 'inventory') {
      setActiveTab('inventory');
    }
  }, [requestedTab, canPrescribe, isAuthenticated]);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    if (searchParams.get('tab') || searchParams.get('patientId') || searchParams.get('recordId')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('tab', tabKey);
      if (tabKey !== 'prescribe') {
        nextParams.delete('patientId');
        nextParams.delete('recordId');
      }
      setSearchParams(nextParams, { replace: true });
    }
  };

  const tabs = [
    { key: 'inventory', label: 'Kho thuốc phòng khám', icon: Package, visible: true },
    { key: 'prescribe', label: 'Kê đơn thuốc', icon: Pill, visible: canPrescribe },
    { key: 'prescriptions', label: 'Đơn thuốc & Xuất kho', icon: ClipboardList, visible: isAuthenticated, badge: pendingCount }
  ].filter((tab) => tab.visible);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="inline-block px-3 py-1 bg-primary-50 text-primary-800 border border-primary-200 dark:bg-primary-950 dark:text-primary-200 dark:border-primary-800 rounded-md text-xs font-semibold mb-2">
            Quản Lý Dược Lâm Sàng
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-slate-100">
            Kho Thuốc &amp; Kê Đơn Điện Tử
          </h1>
          <p className="text-sm text-stone-500 dark:text-slate-400 mt-1">
            Tra cứu tồn kho, kiểm soát cảnh báo thuốc sắp hết, kê đơn thuốc và duyệt xuất kho.
          </p>
        </div>

        {!isAuthenticated ? (
          <Link
            to="/login"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors shrink-0"
          >
            <LogIn className="w-4 h-4 mr-2" /> Đăng nhập để kê đơn / xuất kho
          </Link>
        ) : (
          <div className="text-xs px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 shrink-0">
            Đang đăng nhập: <span className="font-semibold">{user?.fullName}</span> ({ROLE_LABELS[role] || role})
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`inline-flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                isActive
                  ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.label}
              {tab.badge > 0 && (
                <span className={`ml-2 px-1.5 py-0.5 text-xs rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="print:hidden">
        {activeTab === 'inventory' && (
          <MedicineTable
            medicines={medicines}
            summary={medicineSummary}
            loading={medicinesLoading}
            error={medicinesError}
            onRetry={refetchMedicines}
            canManage={canManageInventory}
            canViewStock={canViewStock}
            onAdd={handleOpenAdd}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteMedicine}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedUnit={selectedUnit}
            onUnitChange={setSelectedUnit}
            onlyLowStock={onlyLowStock}
            onLowStockChange={setOnlyLowStock}
            pagination={pagination}
            onPageChange={setPage}
          />
        )}

        {activeTab === 'prescribe' && canPrescribe && (
          <PrescriptionBuilder
            medicines={prescribeMedicines.length > 0 ? prescribeMedicines : medicines}
            patients={patients}
            initialPatientId={initialPatientId}
            initialRecordId={initialRecordId}
            onCreatePrescription={handleCreatePrescription}
          />
        )}

        {activeTab === 'prescriptions' && isAuthenticated && (
          <PrescriptionList
            prescriptions={prescriptions}
            loading={prescriptionsLoading}
            error={prescriptionsError}
            onRetry={loadPrescriptions}
            canDispense={canDispense}
            onDispense={handleDispensePrescription}
            onPrint={setPrintingPrescription}
          />
        )}
      </div>

      <MedicineFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingMedicine}
        onSubmit={handleSaveMedicine}
        submitting={submittingMedicine}
      />

      <PrintablePrescription
        prescription={printingPrescription}
        onClose={() => setPrintingPrescription(null)}
      />
    </div>
  );
};

export default PharmacyInventoryPage;
