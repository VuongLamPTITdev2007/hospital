# MedCare — Hệ Thống Phòng Khám Đa Khoa Quốc Tế & Hồ Sơ Y Tế Điện Tử

<p align="center">
  <img src="https://img.shields.io/badge/React-18-0B544A?style=for-the-badge&logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6-0F6B5E?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Express.js-4-172220?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-Mongoose-0B544A?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-0F6B5E?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

> **MedCare** là ứng dụng web Full-Stack (MERN) quản trị vận hành phòng khám đa khoa, đặt lịch khám trực tuyến chống trùng khung giờ, lập hồ sơ bệnh án điện tử, quản lý kho dược – kê đơn thuốc, diễn đàn hỏi đáp y khoa, thống kê điều hành và tích hợp Trợ lý AI Chatbot đặt lịch.

---

## Truy cập nhanh (Không cần chạy Localhost)

Dự án đã được cấu hình chạy **Full-Stack trên 1 đường dẫn HTTPS duy nhất** (Express phục vụ cả REST API `/api/*` lẫn giao diện React `client/dist`) kèm Blueprint [`render.yaml`](./render.yaml) triển khai miễn phí tại khu vực **Singapore**.

| Truy cập | Đường dẫn | Ghi chú |
| :--- | :--- | :--- |
| **Link Web Online (Render)** | `https://medcare-clinic.onrender.com` *(cập nhật sau khi bấm Deploy)* | Truy cập trực tiếp trên điện thoại & máy tính, không cần cài Node.js hay chạy localhost |
| **Triển khai 1-Click lên Render** | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/VuongLamPTITdev2007/hospital) | Đăng nhập Render bằng GitHub → điền `MONGO_URI` → bấm **Apply** (miễn phí, không cần thẻ) |

> **Lưu ý khi dùng gói miễn phí Render:** Nếu quá 15 phút không có người truy cập, server sẽ tự ngủ và mất khoảng **30–50 giây** để khởi động lại ở lượt mở đầu tiên.

---

## Tài khoản Trải nghiệm theo 4 Vai trò

Hệ thống tự động điều hướng và thay đổi giao diện hiển thị phù hợp với từng vai trò ngay sau khi đăng nhập:

| Vai trò | Email | Mật khẩu | Trang đích & Quyền giao diện |
| :--- | :--- | :--- | :--- |
| **Bệnh nhân** | `benhnhan@gmail.com` | `123456` | Trang chủ phòng khám (`/`), đặt lịch 4 bước, lịch hẹn của tôi, đánh giá bác sĩ, Trợ lý AI Chatbot |
| **Bác sĩ** | `lanhieu.nguyen@medcare.vn` | `123456` | Bàn khám bệnh (`/examination`), kê đơn thuốc (`/pharmacy`), giải đáp y khoa (ẩn Đặt lịch & Chatbot) |
| **Dược sĩ** | `duocsi.mai@medcare.vn` | `123456` | Kho dược & Duyệt xuất đơn (`/pharmacy`), cảnh báo tồn kho thấp, in đơn PDF |
| **Quản trị viên** | `admin@medcare.vn` | `123456` | Cổng quản trị & Thống kê doanh thu theo chuyên khoa (`/admin`), quản lý nhân sự RBAC 4 vai trò |

*(Có thể dùng thêm tài khoản bác sĩ `doctor.an@medcare.vn` / `123456` hoặc tự đăng ký tài khoản bệnh nhân mới tại `/register`.)*

---

## Phân chia 6 Phân hệ Full-Stack (Nhóm 6 Thành viên)

| Thành viên | Phân hệ đảm nhiệm | Frontend (`hệ thống/client/src/`) | Backend (`hệ thống/server/`) |
| :--- | :--- | :--- | :--- |
| **Nguyễn Thọ Việt Dũng (Leader)** | Cổng Bác sĩ & Chuyên khoa, Kiến trúc nền tảng, Auth & Giao diện thương mại | `features/doctors/`, `features/common/`, `features/auth/`, `components/common/`, `utils/roleConfig.js` | `doctorController.js`, `specialtyController.js`, `authController.js`, `middlewares/auth.js` |
| **Lưu Công Chung** | Đặt lịch 4 bước (Booking Engine), Giữ chỗ 5 phút & Chống Race Condition | `features/booking/`, `store/slices/bookingSlice.js`, `hooks/useCountdown.js` | `appointmentController.js`, `models/Appointment.js`, `test_tv2_booking.js` |
| **Vương Gia Khánh** | Bàn làm việc Bác sĩ, Hàng đợi khám & Hồ sơ Bệnh án Điện tử (EHR) | `features/examination/` | `medicalRecordController.js`, `models/MedicalRecord.js` |
| **Vũ Ngọc Mai** | Quản lý Kho Dược phẩm, Kê đơn thuốc động & Duyệt xuất kho | `features/pharmacy/` | `medicineController.js`, `prescriptionController.js`, `Medicine.js`, `Prescription.js` |
| **Nguyễn Thùy Linh** | Diễn đàn Hỏi - Đáp Y tế Cộng đồng & Đánh giá Bác sĩ chống spam 3 lớp | `features/community/` | `communityController.js`, `models/Discussion.js`, `models/Review.js` |
| **Nguyễn Bình Minh** | Quản trị Admin (Aggregation Pipeline, RBAC) & Trợ lý AI Chatbot Đặt lịch | `features/admin/`, `features/chatbot/`, `hooks/useFetch.js` | `adminController.js`, `chatController.js`, `services/*`, `scripts/testChatFlow.js` |

---

## Điểm nổi bật về Kỹ thuật & Bảo mật

- **Giao diện thương mại & Phân quyền hiển thị chặt chẽ:** Thiết kế chuyên biệt phòng khám (phông chữ `Lora` + `Be Vietnam Pro`, chế độ Sáng/Tối, Responsive di động), tự tách menu và Trang chủ theo từng vai trò (Khách, Bệnh nhân, Bác sĩ, Dược sĩ, Quản trị viên).
- **Chống trùng khung giờ (Race Condition) 2 lớp:** Kết hợp tự động giải phóng slot quá 5 phút và **MongoDB Partial Unique Index** (`unique_active_doctor_slot`) trả mã `HTTP 409 Conflict` khi 2 bệnh nhân đặt cùng 1 slot.
- **Toàn vẹn dữ liệu bằng MongoDB ACID Transaction:** Đồng bộ lập bệnh án ↔ hoàn tất lịch khám (TV 3), kê đơn ↔ liên kết bệnh án và duyệt xuất kho trừ tồn kho nguyên tử tự rollback khi thiếu thuốc (TV 4).
- **Chống đánh giá ảo 3 lớp:** Xác thực chính chủ ca khám → bắt buộc trạng thái `completed` kèm bệnh án thật → chống trùng lặp qua `unique: true` trên `appointmentId` và tự động cập nhật điểm trung bình sang `DoctorProfile` (TV 5).
- **Thống kê Aggregation Pipeline & AI Chatbot an toàn:** JOIN 2 tầng `$lookup` tính doanh thu theo chuyên khoa song song bằng `Promise.all`; Trợ lý AI dùng Function Calling đọc lịch thật từ DB kèm Rate Limit (`429`), lọc dữ liệu nhạy cảm và chữ ký HMAC chống giả mạo khung giờ (TV 6).
- **Xác thực JWT thời gian thực:** `verifyToken` kiểm tra trực tiếp trạng thái khóa `isActive` trong MongoDB ở mọi request; chặn tự nâng quyền nhân sự khi đăng ký.

---

## Cấu trúc Thư mục Dự án

```text
.
├── README.md                  # Trang giới thiệu chính trên GitHub
├── render.yaml                # Blueprint triển khai 1-Click Full-Stack lên Render
├── hệ thống/                  # Mã nguồn ứng dụng Full-Stack (Monorepo)
│   ├── package.json           # Script chạy dev, build production và kiểm thử
│   ├── client/                # Frontend React 18 + Vite + Tailwind + Redux Toolkit
│   └── server/                # Backend Node.js + Express + Mongoose (9 Collections)
└── tài liệu/                  # Bộ tài liệu đồ án & ôn tập của Nhóm 6
    ├── BaoCao_CuoiKy_MedCare_Nhom6.docx
    ├── TaiLieu_OnTap_KienThuc_6ThanhVien_MedCare.docx
    ├── TaiLieu_OnTap_KienThuc_6ThanhVien_MedCare.md
    ├── DeXuat_DeTai_MedCare_Nhom6.docx
    └── LoTrinh_Vibecoding_Nhom6_MedCare.docx
```

---

## Hướng dẫn Cài đặt & Chạy Local (Phát triển)

### 1. Cài đặt thư viện
```bash
cd "hệ thống"
npm run install:all
```

### 2. Tạo file môi trường `hệ thống/server/.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=<chuỗi_kết_nối_MongoDB_Atlas_của_nhóm>
JWT_SECRET=medcare_super_secret_jwt_key_2026_vibecoding
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openai/gpt-4o-mini
```

### 3. Khởi chạy chế độ phát triển (2 Terminal)
```bash
# Terminal 1: Backend API (http://localhost:5000)
cd "hệ thống"
npm run dev:server

# Terminal 2: Frontend Vite (http://localhost:5173)
cd "hệ thống"
npm run dev:client
```

### 4. Chạy các bộ kiểm thử tự động
```bash
# Kiểm thử Đặt lịch & chống trùng lịch Race Condition (8 kịch bản)
cd "hệ thống"
npm run test:booking

# Kiểm thử luồng Trợ lý AI Chatbot đặt lịch
cd "hệ thống/server"
node scripts/testChatFlow.js

# Kiểm thử đóng gói Frontend Production
cd "hệ thống/client"
npm run build
```

---

## Hướng dẫn Triển khai Online miễn phí lên Render (2 phút)

1. Đảm bảo code mới nhất đã được gộp sang nhánh **`main`** trên GitHub.
2. Nhấn vào nút **Deploy to Render** ở đầu trang README này (hoặc truy cập `https://dashboard.render.com` → **New +** → **Blueprint** → chọn repo `VuongLamPTITdev2007/hospital`).
3. Render tự đọc file [`render.yaml`](./render.yaml), bạn chỉ cần dán giá trị:
   - `MONGO_URI`: chuỗi kết nối MongoDB Atlas (nhớ bật IP `0.0.0.0/0` trong mục *Network Access* của MongoDB Atlas để Render truy cập được).
   - `OPENROUTER_API_KEY` *(tùy chọn)*: khóa API nếu muốn bật Trợ lý AI Chatbot online.
4. Nhấn **Apply** và chờ khoảng 2 phút → nhận ngay đường dẫn công khai dạng `https://medcare-clinic.onrender.com` để sử dụng mọi lúc mọi nơi mà không cần chạy localhost.

---

*Dự án Học phần Lập trình Web — Nhóm 6 · MedCare Clinic Management System.*
