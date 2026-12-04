import { createSlice } from '@reduxjs/toolkit';


export const getVietnamDateString = (offsetDays = 0) => {
  const vnTodayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  if (offsetDays === 0) return vnTodayStr;
  const target = new Date(`${vnTodayStr}T00:00:00Z`);
  target.setUTCDate(target.getUTCDate() + offsetDays);
  return target.toISOString().slice(0, 10);
};


const getDefaultBookingDate = () => getVietnamDateString(1);

const initialState = {
  step: 1,
  selectedDoctor: null,
  selectedDate: getDefaultBookingDate(),
  selectedSlot: '',
  patientInfo: {
    fullName: '',
    phone: '',
    email: '',
    gender: 'Nam',
    dob: '1995-01-01',
    symptoms: ''
  },
  depositAmount: 50000,
  holdingInfo: null,
  confirmedBooking: null
};

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    selectDoctor: (state, action) => {
      const payload = action.payload;
      if (!payload) {
        state.selectedDoctor = null;
        state.selectedSlot = '';
        return;
      }

      const normalizedId = payload.doctorId || payload.userId?._id || payload.userId || payload.id || payload._id;
      state.selectedDoctor = {
        ...payload,
        id: normalizedId,
        doctorId: normalizedId,
        doctorProfileId: payload.doctorProfileId || payload._id,
        name: payload.name || payload.userId?.fullName || 'Bác sĩ MedCare',
        specialty: payload.specialty || payload.specialtyId?.name || 'Đa khoa',
        avatar: payload.avatar || payload.userId?.avatar,
        fee: payload.fee ?? payload.consultationFee ?? 350000
      };
      state.selectedSlot = '';
    },
    selectDate: (state, action) => {
      state.selectedDate = action.payload;
      state.selectedSlot = '';
    },
    selectSlot: (state, action) => {
      state.selectedSlot = action.payload;
    },
    setPatientInfo: (state, action) => {
      state.patientInfo = { ...state.patientInfo, ...action.payload };
    },
    setStep: (state, action) => {
      state.step = action.payload;
    },
    nextStep: (state) => {
      if (state.step < 4) state.step += 1;
    },
    prevStep: (state) => {
      if (state.step > 1) state.step -= 1;
    },
    setHoldingInfo: (state, action) => {
      state.holdingInfo = action.payload;
    },
    clearHoldingInfo: (state) => {
      state.holdingInfo = null;
    },
    setConfirmedBooking: (state, action) => {
      state.confirmedBooking = action.payload;
    },
    resetBooking: (state) => {
      return {
        ...initialState,
        selectedDate: getDefaultBookingDate()
      };
    }
  }
});

export const {
  selectDoctor,
  selectDate,
  selectSlot,
  setPatientInfo,
  setStep,
  nextStep,
  prevStep,
  setHoldingInfo,
  clearHoldingInfo,
  setConfirmedBooking,
  resetBooking
} = bookingSlice.actions;

export default bookingSlice.reducer;
