# TÀI LIỆU ÔN TẬP KIẾN THỨC & CHUẨN BỊ VẤN ĐÁP — DỰ ÁN MEDCARE (NHÓM 6)

> **Mục tiêu tài liệu:** Giúp từng thành viên trong Nhóm 6 nắm chắc 100% kiến thức lập trình Web Full-Stack (React, Express, MongoDB) gắn trực tiếp với **đúng các file, API, Schema, Hook và luồng nghiệp vụ** mà bản thân đảm nhiệm để tự tin trả lời mọi câu hỏi vấn đáp của giảng viên.
>
> **Cách học hiệu quả:**
> 1. Cả 6 thành viên đọc kỹ **Phần 0 (Kiến thức nền tảng chung)** để không bị hỏi chéo kiến trúc hệ thống.
> 2. Mỗi thành viên học sâu **Chương của riêng mình (Phần 1 → Phần 6)**, mở song song các file code được liệt kê và thử tự giải thích lại từng câu hỏi vấn đáp.
> 3. Cuối cùng xem **Phần 7 (Kịch bản Demo liên hoàn 4 vai trò)** để phối hợp trình bày trơn tru khi bảo vệ.

---

## PHẦN 0: KIẾN THỨC NỀN TẢNG CHUNG (CẢ 6 THÀNH VIÊN ĐỀU PHẢI NẮM)

### 0.1. Kiến trúc tổng thể & Vòng đời 1 Request trong MedCare
MedCare được xây dựng theo kiến trúc **Client–Server tách biệt (MERN Stack)**:
- **Frontend (SPA — Single Page Application):** React 18 + Vite (chạy cổng `5173`) + Tailwind CSS + React Router v6 + Context API + Redux Toolkit.
- **Backend (RESTful API):** Node.js + Express.js (chạy cổng `5000`).
- **Database:** MongoDB Atlas (đám mây) kết nối qua Mongoose ODM (9 Collection).

**Luồng đi của 1 yêu cầu từ giao diện xuống CSDL:**
1. Người dùng thao tác trên Component React (ví dụ: bấm nút *Đặt lịch* hoặc *Lưu bệnh án*).
2. Component gọi API thông qua `axiosClient` (`client/src/api/axiosClient.js`) — **tuyệt đối không dùng `fetch()` trực tiếp**.
3. **Axios Request Interceptor** tự động đọc `medcare_token` trong `localStorage` và gắn header `Authorization: Bearer <token>`.
4. Request đi tới Express (`server/server.js`) → đi qua `cors()` và `express.json()` → khớp đúng Router (`/api/doctors`, `/api/appointments`, `/api/records`, ...).
5. Nếu route cần bảo vệ, request đi qua middleware **`verifyToken`** (xác thực JWT và kiểm tra `isActive` mới nhất trong DB) → đi qua **`authorizeRoles(...)`** (kiểm tra RBAC).
6. Controller xử lý nghiệp vụ, tương tác với MongoDB qua Mongoose Model (`User`, `Appointment`, `MedicalRecord`, ...), trả về JSON kèm mã trạng thái HTTP chuẩn (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`).
7. Nếu có lỗi bất ngờ, `next(error)` chuyển về **`errorHandler.js`** tập trung (tự động đổi lỗi MongoDB `E11000` thành `409 Conflict`, `ValidationError` thành `400 Bad Request`, `CastError` thành `404 Not Found`).
8. **Axios Response Interceptor** bóc sẵn `response.data`; nếu nhận `401`, tự xóa token cũ khỏi `localStorage` và điều hướng về `/login`.

### 0.2. Xác thực (Authentication) & Phân quyền (Authorization — RBAC)
- **Authentication (Bạn là ai?):**
  - Khi đăng ký (`POST /api/auth/register`), backend dùng `bcryptjs` (`bcrypt.hash`) băm mật khẩu trước khi lưu (không bao giờ lưu mật khẩu dạng chữ thuần), đồng thời **ép cứng `role: 'patient'`** để chặn người lạ tự đăng ký quyền `admin` hoặc `doctor`.
  - Khi đăng nhập (`POST /api/auth/login`), backend so khớp mật khẩu bằng `bcrypt.compare`, kiểm tra `user.isActive !== false`, rồi ký chuỗi **JWT** (`jsonwebtoken`) có thời hạn (`JWT_EXPIRES_IN=7d`).
- **Authorization (Bạn được làm gì? — 2 lớp Frontend + Backend):**
  - **Lớp Backend (chốt chặn bảo mật thật):** `verifyToken` trong `server/middlewares/auth.js` không chỉ giải mã JWT mà còn **truy vấn lại `User` trong MongoDB** để nếu Admin vừa khóa tài khoản (`isActive: false`), token cũ lập tức bị từ chối với mã `401`. Sau đó `authorizeRoles('doctor', 'admin')` chặn sai vai trò bằng mã `403 Forbidden`.
  - **Lớp Frontend (trải nghiệm người dùng):** `ProtectedRoute.jsx` dùng `<Navigate to="/login" replace />` hoặc `<Navigate to="/" replace />` chặn truy cập trái phép, kết hợp `roleConfig.js` ẩn/hiện menu `Navbar`, giao diện `HomePage` và `ChatWidget` phù hợp với từng vai trò.

### 0.3. Khi nào dùng `useState`, `Context API` và `Redux Toolkit`?
- **`useState` (Local State):** Dữ liệu chỉ dùng nội bộ 1 trang/component (ô tìm kiếm, đóng mở modal, tab đang chọn, trạng thái `loading`/`error`).
- **`Context API` (`AuthContext`, `ThemeContext`):** Dữ liệu toàn cục nhưng **ít thay đổi tần suất cao** — thông tin phiên đăng nhập (`user`, `token`, `login`, `logout`) và chế độ sáng/tối (`isDark`, `toggleTheme`).
- **`Redux Toolkit` (`bookingSlice`):** Luồng dữ liệu phức tạp **nhiều bước (Multi-step)** đi qua nhiều component và thậm chí từ trang khác nhảy sang (`DoctorDetailPage`, `DoctorListPage`, `ChatWidget` đều `dispatch(selectDoctor)` / `setHoldingInfo` / `setStep` vào `BookingPage`).

### 0.4. Bảng đối chiếu nhanh 9 tiêu chí chấm điểm của Giảng viên
| STT | Tiêu chí | Minh chứng thực tế trong MedCare |
| :---: | :--- | :--- |
| 1 | HTML5, CSS3/Tailwind, Responsive, Dark/Light | Tailwind CSS, `Navbar` có mobile drawer, `ThemeContext` đổi class `dark` trên `<html>`, `@media print` in phiếu/đơn thuốc |
| 2 | ES6 chuẩn mực | 100% `const`/`let` (0 từ khóa `var`), arrow function, destructuring, template literals, `async/await`, `Promise.all` |
| 3 | Component & Controlled Form | Hơn 45 component tái sử dụng (`Button`, `Input`, `Modal`, `Loader`, ...), mọi form kiểm soát bằng `value` + `onChange` và validate |
| 4 | React Hooks & Custom Hooks | 3 Custom Hook (`useDebounce`, `useCountdown`, `useFetch`), có cleanup `clearTimeout`/`clearInterval`, `useMemo`, `useCallback`, `useRef` |
| 5 | React Router v6 (SPA) | Nested route `<Outlet />`, dynamic route `/doctors/:id` (`useParams`), `useSearchParams`, `ProtectedRoute` (`<Navigate />`), trang 404 `*` |
| 6 | State Management | `Context API` (`AuthContext`, `ThemeContext`) + `Redux Toolkit` (`store.js`, `bookingSlice.js`) |
| 7 | REST API Express | 10 nhóm router danh từ số nhiều, mã HTTP chuẩn `200/201/400/401/403/404/409/429`, `errorHandler` tập trung |
| 8 | MongoDB (Mongoose) | 9 Collection liên kết qua `ObjectId` + `populate`, Partial Unique Index, ACID Transaction, Aggregation Pipeline |
| 9 | Bảo mật & Xác thực | `bcrypt`, JWT + kiểm tra `isActive` live, RBAC 4 vai trò, chặn nâng quyền đăng ký, Rate Limit & HMAC token ở Chatbot |

---

## PHẦN 1: THÀNH VIÊN 1 — NGUYỄN THỌ VIỆT DŨNG (LEADER)
**Phân hệ đảm nhiệm:** Cổng Bác sĩ & Chuyên khoa + Kiến trúc nền tảng, Auth, Routing & Giao diện thương mại phân quyền.

### 1.1. Bản đồ file phụ trách
- **Backend:**
  - `server/server.js`, `server/middlewares/auth.js`, `server/middlewares/errorHandler.js`
  - `server/models/User.js`, `server/models/Specialty.js`, `server/models/DoctorProfile.js`
  - `server/controllers/authController.js`, `server/controllers/doctorController.js`, `server/controllers/specialtyController.js`
  - `server/routes/authRoutes.js`, `server/routes/doctorRoutes.js`, `server/routes/specialtyRoutes.js`
- **Frontend:**
  - `client/src/App.jsx`, `client/src/api/axiosClient.js`, `client/src/utils/roleConfig.js`
  - `client/src/context/AuthContext.jsx`, `client/src/context/ThemeContext.jsx`
  - `client/src/components/common/` (`Navbar.jsx`, `ProtectedRoute.jsx`, `Button.jsx`, `Input.jsx`, `Modal.jsx`, `Loader.jsx`)
  - `client/src/hooks/useDebounce.js`
  - `client/src/features/common/HomePage.jsx`, `NotFoundPage.jsx`
  - `client/src/features/auth/LoginPage.jsx`, `RegisterPage.jsx`
  - `client/src/features/doctors/DoctorListPage.jsx`, `DoctorDetailPage.jsx`

### 1.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Đăng ký bệnh nhân (ép `role: 'patient'`, hash mật khẩu) → `201` / `409` |
| `POST` | `/api/auth/login` | Public | Xác thực email/mật khẩu, kiểm tra `isActive`, cấp JWT → `200` / `401` |
| `GET` | `/api/auth/me` | `verifyToken` | Lấy thông tin người dùng hiện tại khi F5 trang → `200` / `401` |
| `GET` | `/api/specialties` | Public | Lấy danh mục chuyên khoa đang hoạt động → `200` |
| `GET` | `/api/doctors` | Public | Tìm kiếm, lọc chuyên khoa, sắp xếp, phân trang bác sĩ → `200` |
| `GET` | `/api/doctors/:id` | Public | Lấy chi tiết 1 bác sĩ + đánh giá thực tế (`reviews`) → `200` / `404` |
| `PUT` | `/api/doctors/:id` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Cập nhật hồ sơ bác sĩ → `200` / `403` / `404` |

### 1.3. Kiến thức cốt lõi cần nắm vững
1. **Custom Hook `useDebounce` (`client/src/hooks/useDebounce.js`):**
   - **Vấn đề:** Nếu gõ *"Nguyễn Lân Hiếu"* (15 ký tự) mà mỗi phím gọi 1 API, server sẽ nhận 15 request liên tiếp gây nghẽn và chớp giao diện.
   - **Cách hoạt động:** Dùng `useEffect` đặt `setTimeout(..., 400)`. Mỗi khi `value` thay đổi trước 400ms, hàm **cleanup `return () => clearTimeout(handler)`** sẽ hủy timer cũ. Chỉ khi người dùng ngừng gõ đủ 400ms, `debouncedSearch` mới đổi và kích hoạt `fetchDoctors()`.
2. **Tìm kiếm an toàn & Liên kết 3 bảng trong `doctorController.js`:**
   - `DoctorProfile` lưu `userId` (trỏ sang `User` lấy `fullName`, `avatar`, `isActive`) và `specialtyId` (trỏ sang `Specialty` lấy `name`). Dùng `.populate('userId', ...)` và `.populate('specialtyId', ...)`.
   - Khi lọc bằng Regex, phải chạy hàm **`escapeRegex`** để vô hiệu hóa ký tự đặc biệt (`. * + ? ^ $ ( ) [ ] \`) nhằm tránh lỗi crash Regex hoặc tấn công ReDoS.
   - Phân trang: tính `skip = (page - 1) * limit`, trả về kèm `total`, `page`, `totalPages = Math.ceil(total / limit)`.
   - Xử lý `404` chuẩn: Nếu DB đã kết nối mà truy cập `/api/doctors/<id_không_tồn_tại>`, backend trả `404` (hoặc `CastError` → `404`) và frontend hiển thị trạng thái *Không tìm thấy bác sĩ* thay vì tự bịa dữ liệu giả.
3. **Đồng bộ URL Query Params & Điều hướng vào Redux (`DoctorListPage` & `DoctorDetailPage`):**
   - Dùng `useSearchParams()` đọc `?search=` và `?specialty=` từ Trang chủ hoặc Footer.
   - Trong `DoctorDetailPage.jsx`, khi bệnh nhân bấm trực tiếp vào 1 khung giờ trong lịch tuần (`dayOfWeek: 1..7`), hàm `getNextDateForDayOfWeek()` tính ra ngày gần nhất theo **giờ Việt Nam (`Asia/Ho_Chi_Minh`)** (nếu trùng hôm nay nhưng giờ đã qua thì tự đẩy sang tuần sau), rồi `dispatch(selectDoctor)`, `dispatch(selectDate)`, `dispatch(selectSlot)`, `dispatch(setStep(2))` và chuyển sang `/booking`.
4. **Phân quyền giao diện tập trung (`roleConfig.js` + `ProtectedRoute.jsx`):**
   - Tách cấu hình menu, nhãn tiếng Việt (`Bệnh nhân`, `Bác sĩ`, `Dược sĩ`, `Quản trị viên`) và đường dẫn mặc định sau đăng nhập (`ROLE_HOME_PATH`) vào `roleConfig.js` để `Navbar`, `App` Footer, `HomePage`, `LoginPage` dùng chung 1 nguồn sự thật.
   - Hiểu rõ: **ẩn nút trên giao diện chỉ để gọn UX, còn bảo mật thực sự nằm ở middleware Backend (`verifyToken` + `authorizeRoles`)**.

### 1.4. Liên kết với các phân hệ khác
- Cung cấp `DoctorProfile` và `Specialty` cho **TV 2 (Booking)**, **TV 5 (Lọc chuyên khoa Hỏi - Đáp & cập nhật điểm sao)** và **TV 6 (Thống kê doanh thu theo chuyên khoa & Chatbot tìm bác sĩ)**.
- Cung cấp khung `AuthContext`, `axiosClient`, `ProtectedRoute`, `Navbar` dùng chung cho toàn bộ 5 phân hệ còn lại.

### 1.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 1)
1. **Hỏi:** *Tại sao phải viết `return () => clearTimeout(handler)` trong `useDebounce`?*
   - **Trả lời:** Đó là cleanup function của `useEffect`. Mỗi khi `value` đổi trước khi hết 400ms hoặc khi component bị unmount, React sẽ hủy bộ đếm cũ để tránh gọi API thừa và tránh cập nhật state trên component đã bị hủy.
2. **Hỏi:** *Nếu một người dùng biết URL `/admin` rồi tự gõ thẳng lên thanh địa chỉ trình duyệt thì chuyện gì xảy ra?*
   - **Trả lời:** Có 2 lớp chặn. Lớp 1 ở Frontend: `ProtectedRoute` kiểm tra `isAuthenticated` và `allowedRoles={['admin']}` → đẩy về `/login` hoặc `/`. Lớp 2 ở Backend (quan trọng nhất): dù họ dùng Postman gọi thẳng `GET /api/admin/analytics`, middleware `verifyToken` và `authorizeRoles('admin')` vẫn chặn và trả `401` hoặc `403`.
3. **Hỏi:** *Tại sao `verifyToken` lại phải query thêm `User.findById(decoded.id)` trong MongoDB thay vì tin luôn thông tin trong JWT?*
   - **Trả lời:** JWT là stateless — nếu Admin vừa khóa tài khoản (`isActive: false`) hoặc đổi vai trò của nhân viên thì JWT cũ vẫn còn hạn chữ ký. Truy vấn lại DB giúp thu hồi quyền truy cập ngay lập tức.
4. **Hỏi:** *Tại sao cần tách `User` và `DoctorProfile` thành 2 collection thay vì nhét chung hết vào `User`?*
   - **Trả lời:** Vì phần lớn bản ghi `User` là bệnh nhân hoặc dược sĩ, không có học vị, phí khám hay lịch tuần `workingHours`. Tách `DoctorProfile` (quan hệ 1-1 qua `userId` `unique: true`) giúp schema gọn, tránh hàng loạt trường `null` và dễ đánh index tìm bác sĩ.
5. **Hỏi:** *Axios Interceptor trong `axiosClient.js` giải quyết bài toán gì?*
   - **Trả lời:** Gom logic lặp lại vào 1 chỗ: Request Interceptor tự gắn `Authorization: Bearer <token>` cho mọi API private; Response Interceptor tự bóc `response.data` và chuẩn hóa thông báo lỗi, đồng thời tự đăng xuất khi gặp lỗi `401`.

---

## PHẦN 2: THÀNH VIÊN 2 — LƯU CÔNG CHUNG
**Phân hệ đảm nhiệm:** Booking Engine (Đặt lịch 4 bước), Giữ chỗ 5 phút & Chống trùng lịch (Race Condition).

### 2.1. Bản đồ file phụ trách
- **Backend:**
  - `server/models/Appointment.js`
  - `server/services/slotPolicy.js`
  - `server/controllers/appointmentController.js`
  - `server/routes/appointmentRoutes.js`
  - `server/test_tv2_booking.js` (script kiểm thử tích hợp 8 kịch bản)
- **Frontend:**
  - `client/src/store/store.js`, `client/src/store/slices/bookingSlice.js`
  - `client/src/hooks/useCountdown.js`
  - `client/src/features/booking/BookingPage.jsx`, `BookingStepWizard.jsx`, `DoctorSlotSelector.jsx`, `PatientInfoForm.jsx`, `HoldPaymentStep.jsx`, `BookingConfirmationPass.jsx`, `MyAppointmentsTab.jsx`

### 2.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/appointments/doctors` | Public | Danh sách bác sĩ đang hoạt động phục vụ đặt lịch → `200` |
| `GET` | `/api/appointments/slots?doctorId=&date=` | Public | Giải phóng slot giữ quá 5p, trả lưới slot 30p (trống / đã đặt / quá giờ) → `200` / `400` / `404` |
| `POST` | `/api/appointments/hold` | `verifyToken`, `authorizeRoles('patient')` | Tạo lịch `status: 'holding'` có `holdingExpiresAt` = +5 phút → `201` / `409 Conflict` |
| `POST` | `/api/appointments/:id/confirm` | `verifyToken` | Kiểm tra chính chủ + chưa hết 5 phút → đổi `status: 'confirmed'`, `paymentStatus: 'paid'` → `200` / `400` / `403` |
| `POST` | `/api/appointments/:id/cancel` | `verifyToken` | Hủy lịch hẹn (đổi `status: 'cancelled'`, giải phóng slot cho người khác đặt) → `200` / `403` |
| `GET` | `/api/appointments/my-appointments` | `verifyToken` | Danh sách lịch hẹn của bệnh nhân đang đăng nhập → `200` |

### 2.3. Kiến thức cốt lõi cần nắm vững
1. **Redux Toolkit (`bookingSlice.js`) cho quy trình 4 bước:**
   - **State quản lý:** `step` (1→4), `selectedDoctor`, `selectedDate`, `selectedSlot`, `patientInfo`, `holdingInfo`, `confirmedBooking`.
   - **Ưu điểm của Redux Toolkit:** Dùng thư viện `Immer` bên dưới nên trong reducer có thể viết `state.step = 3` trông như sửa trực tiếp nhưng thực chất vẫn tạo state mới bất biến (immutable). Cho phép cả `DoctorDetailPage` (TV 1) lẫn `ChatWidget` (TV 6) đẩy dữ liệu thẳng vào bước 2 hoặc bước 3 của `BookingPage`.
2. **Custom Hook `useCountdown` (`client/src/hooks/useCountdown.js`):**
   - Dùng `setInterval` mỗi 1000ms giảm `secondsLeft` đi 1; bắt buộc có **`return () => { if (intervalId) clearInterval(intervalId); }`** để tránh rò rỉ bộ nhớ (memory leak) khi chuyển trang.
   - Khi `secondsLeft === 0`, dừng đếm và gọi callback `onFinish()` báo hết thời gian giữ chỗ.
   - **Điểm tinh tế ở `HoldPaymentStep.jsx`:** Số giây khởi tạo được tính từ `holdingInfo.holdingExpiresAt` do **server trả về**, không hard-code cố định 300 giây, nên dù bệnh nhân tải lại trang hay chuyển từ Chatbot sang vẫn đếm chính xác thời gian thật còn lại.
3. **Chống trùng lịch (Race Condition) 2 lớp — Kiến thức quan trọng nhất của TV 2:**
   - **Bài toán Race Condition:** Hai bệnh nhân A và B cùng nhìn thấy khung giờ `08:00-08:30` còn trống và cùng bấm nút *Giữ chỗ* ở **cùng 1 mili-giây**. Nếu chỉ dùng `if (await Appointment.findOne(...))` rồi mới `Appointment.create(...)`, cả 2 request đều đọc thấy `null` và đều tạo thành công → **trùng lịch!**
   - **Giải pháp triệt để 2 lớp:**
     - *Lớp 1 (Ứng dụng):* Trước khi tạo mới, chạy `Appointment.updateMany(...)` tự động chuyển các bản ghi `status: 'holding'` đã quá `holdingExpiresAt < now` thành `'cancelled'`.
     - *Lớp 2 (Tầng CSDL — Nguyên tử):* Đánh **Partial Unique Index** (`unique_active_doctor_slot`) trên `{ doctorId: 1, date: 1, timeSlot: 1 }` với điều kiện:
       ```js
       partialFilterExpression: {
         status: { $in: ['holding', 'confirmed', 'waiting', 'in_progress', 'completed'] }
       }
       ```
     - Nhờ Index này, MongoDB tự khóa nguyên tử: request thứ 2 chắc chắn bắn mã lỗi **`E11000` (Duplicate Key)** và Controller bắt lỗi đó trả về **`HTTP 409 Conflict`**.
     - *Tại sao phải là **Partial** Unique Index mà không phải Unique Index thường?* Vì nếu bệnh nhân hủy lịch (`status: 'cancelled'`), bản ghi đó không nằm trong bộ lọc `partialFilterExpression`, nên **người khác vẫn có thể đặt lại khung giờ đó** mà không bị lỗi trùng!
4. **Chuẩn hóa dữ liệu & Múi giờ Việt Nam (`slotPolicy.js`):**
   - `normalizeSlot` bỏ khoảng trắng thừa (`'08:00 - 08:30'` → `'08:00-08:30'`) để tránh trường hợp 2 chuỗi khác dấu cách lọt qua Unique Index.
   - Khi lấy slot của ngày hôm nay, dùng `toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })` để khóa các khung giờ đã trôi qua theo đúng giờ Việt Nam (không bị lệch múi giờ UTC của server).
5. **VietQR & In phiếu khám điện tử:**
   - Ghép URL `https://img.vietqr.io/image/MB-0987654321-compact2.png?amount=50000&addInfo=MEDCARE%20<bookingCode>` để hiển thị mã QR động theo từng mã hẹn.
   - `BookingConfirmationPass.jsx` dùng `window.print()` kết hợp class `print:hidden` ở Navbar/Footer để in sạch phiếu khám.

### 2.4. Liên kết với các phân hệ khác
- Nhận `doctor` / `date` / `slot` từ **TV 1 (`DoctorDetailPage`)** và lịch đang giữ từ **TV 6 (`ChatWidget`)**.
- Tạo ra các bản ghi `Appointment` (`status: 'confirmed'`) để đưa vào hàng đợi khám bệnh của **TV 3**, sau khi khám xong sẽ mở quyền đánh giá ở **TV 5** và tổng hợp doanh thu ở **TV 6**.

### 2.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 2)
1. **Hỏi:** *Tại sao kiểm tra `findOne` trước khi `create` vẫn không chống được Race Condition? Nhóm em giải quyết thế nào?*
   - **Trả lời:** Vì giữa thời điểm `findOne` và `create` có độ trễ mạng/CPU, 2 request đồng thời đều có thể đọc thấy slot trống rồi cùng ghi. Em giải quyết triệt để ở tầng MongoDB bằng **Partial Unique Index** trên `(doctorId, date, timeSlot)` cho các trạng thái hoạt động, rồi bắt mã lỗi `11000` trả `409 Conflict`.
2. **Hỏi:** *Nếu khách hủy lịch thì khung giờ đó có đặt lại được không? Tại sao?*
   - **Trả lời:** Đặt lại được bình thường. Vì index sử dụng `partialFilterExpression` chỉ áp dụng cho `['holding', 'confirmed', 'waiting', 'in_progress', 'completed']`, loại trừ `'cancelled'`.
3. **Hỏi:** *Nếu khách giữ chỗ xong tắt luôn trình duyệt (không bấm hủy, không thanh toán) thì slot đó có bị treo vĩnh viễn không?*
   - **Trả lời:** Không. Mỗi lịch `holding` có trường `holdingExpiresAt` (+5 phút). Mỗi khi có người tra cứu slot hoặc gọi giữ chỗ mới, server tự chạy `updateMany` chuyển các bản ghi `holding` đã quá hạn sang `cancelled` để giải phóng khung giờ.
4. **Hỏi:** *Tại sao lại dùng Redux Toolkit cho Đặt lịch thay vì truyền props qua `useState`?*
   - **Trả lời:** Quy trình đặt lịch có 4 bước tách thành nhiều component con và còn nhận dữ liệu từ các trang ngoài (`DoctorListPage`, `DoctorDetailPage`, `ChatWidget`). Dùng `bookingSlice` giúp chia sẻ và reset toàn bộ trạng thái đặt lịch tập trung, không phải truyền props qua nhiều tầng (prop drilling).
5. **Hỏi:** *Làm sao em chứng minh được hệ thống chống trùng lịch chạy đúng?*
   - **Trả lời:** Em có file kiểm thử tự động `server/test_tv2_booking.js` gồm 8 kịch bản, trong đó kịch bản 5 & 6 đăng nhập 2 tài khoản bệnh nhân khác nhau cùng giữ 1 slot: bệnh nhân 1 nhận `201 Created`, bệnh nhân 2 lập tức nhận `409 Conflict`, cuối bài tự dọn sạch bản ghi test.

---

## PHẦN 3: THÀNH VIÊN 3 — VƯƠNG GIA KHÁNH
**Phân hệ đảm nhiệm:** Bàn làm việc Bác sĩ, Hàng đợi khám bệnh & Hồ sơ Bệnh án Điện tử (EHR).

### 3.1. Bản đồ file phụ trách
- **Backend:**
  - `server/models/MedicalRecord.js`
  - `server/controllers/medicalRecordController.js`
  - `server/routes/medicalRecordRoutes.js`
- **Frontend:**
  - `client/src/features/examination/DoctorWorkspacePage.jsx`
  - `client/src/features/examination/components/PatientQueuePanel.jsx`
  - `client/src/features/examination/components/PatientHistoryModal.jsx`

### 3.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/records/doctor-queue?date=` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Lấy danh sách bệnh nhân trong hàng đợi của bác sĩ → `200` |
| `PATCH` | `/api/records/appointments/:appointmentId/status` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Chuyển trạng thái ca khám (`confirmed/waiting` → `in_progress` → `completed`) → `200` / `400` / `403` |
| `POST` | `/api/records` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Tạo bệnh án điện tử + đồng bộ đổi lịch hẹn thành `completed` trong Transaction → `201` / `409` |
| `PUT` | `/api/records/:id` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Cập nhật triệu chứng, chẩn đoán, ghi chú, ảnh cận lâm sàng → `200` / `403` / `404` |
| `DELETE` | `/api/records/:id` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Xóa bệnh án → `200` / `403` |
| `GET` | `/api/records/appointment/:appointmentId` | `verifyToken` | Tra cứu bệnh án theo mã lịch hẹn (kiểm tra `canReadRecord`) → `200` / `403` / `404` |
| `GET` | `/api/records/patient/:patientId` | `verifyToken` | Xem lịch sử khám cũ của 1 bệnh nhân (phục vụ bác sĩ khám lại & TV 4 chọn bệnh án kê đơn) → `200` / `403` |

### 3.3. Kiến thức cốt lõi cần nắm vững
1. **MongoDB ACID Transaction trong `createMedicalRecord` (`medicalRecordController.js`):**
   - **Nghiệp vụ:** Khi bác sĩ bấm *Lưu hồ sơ bệnh án*, hệ thống phải thực hiện **2 thao tác ghi trên 2 collection khác nhau**:
     1. Cập nhật `Appointment.status = 'completed'`.
     2. Tạo bản ghi mới trong `MedicalRecord`.
   - **Vấn đề nếu không dùng Transaction:** Nếu thao tác (1) chạy xong nhưng thao tác (2) bị lỗi mạng hoặc lỗi validation, lịch hẹn sẽ bị kẹt ở trạng thái `completed` nhưng **không hề có bệnh án** (dữ liệu bất nhất!).
   - **Giải pháp:** Bọc cả 2 thao tác trong `const session = await mongoose.startSession(); await session.withTransaction(async () => { ... })` và truyền `{ session }` vào cả `findOneAndUpdate` lẫn `MedicalRecord.create`. Nếu 1 bước lỗi, MongoDB tự **rollback toàn bộ**. Luôn có `finally { await session.endSession(); }` để giải phóng tài nguyên.
2. **Bảo vệ dữ liệu y tế nhạy cảm (Ownership & `canReadRecord`):**
   - Trong `medicalRecordController.js`, hàm `canReadRecord(user, record)` đảm bảo:
     - `admin` được xem toàn bộ;
     - `patient` chỉ xem được bệnh án có `record.patientId === user.id`;
     - `doctor` chỉ xem/sửa được ca khám có `appointment.doctorId === user.id`.
   - Nhờ vậy, dù có đăng nhập bằng tài khoản Bác sĩ khác hoặc Bệnh nhân khác và đoán được `recordId`, server vẫn chặn bằng **`403 Forbidden`** (chống lỗ hổng IDOR — Insecure Direct Object Reference).
3. **Ràng buộc dữ liệu 1-1 (`appointmentId: unique: true`):**
   - Mỗi lịch hẹn chỉ tương ứng duy nhất 1 `MedicalRecord`. Trước khi tạo mới, kiểm tra `MedicalRecord.findOne({ appointmentId })`; nếu đã tồn tại thì trả `409 Conflict` kèm `recordId` để giao diện chuyển sang chế độ *Cập nhật bệnh án*.
4. **Tối ưu giao diện Bàn khám (`DoctorWorkspacePage.jsx`):**
   - Dùng `useMemo` tính toán bảng thống kê trong ngày (`total`, `waiting`, `inProgress`, `completed`, tỷ lệ `%`) và lọc hàng đợi theo từ khóa `debouncedSearch` + trạng thái mà không tính lại thừa mỗi lần bác sĩ gõ triệu chứng vào form.
   - Nút **Chuyển sang Kê đơn thuốc**: gọi `navigate('/pharmacy?tab=prescribe&patientId=...&recordId=...', { state: ... })` truyền sẵn bệnh nhân và mã bệnh án vừa lưu sang phân hệ TV 4 (Mai).

### 3.4. Liên kết với các phân hệ khác
- Đọc trực tiếp hàng đợi `Appointment` do **TV 2** tạo ra.
- Sau khi lưu `MedicalRecord` (`status: 'completed'`), dữ liệu này mở khóa 3 luồng phía sau:
  1. **TV 4 (Mai):** Bác sĩ bấm nút kê đơn → truyền `patientId` + `recordId` sang Kho Dược để gắn `prescriptionId` vào bệnh án.
  2. **TV 5 (Linh):** Chỉ các ca khám `completed` **và** có `MedicalRecord` mới được phép gửi đánh giá bác sĩ.
  3. **TV 6 (Minh):** Ca khám chuyển sang `completed` (có `paymentStatus: 'paid'`) được tính vào báo cáo doanh thu Admin.

### 3.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 3)
1. **Hỏi:** *Tại sao tạo bệnh án lại cần dùng `mongoose.startSession()` và `withTransaction`?*
   - **Trả lời:** Vì cần đảm bảo tính nguyên tử (Atomicity) giữa 2 collection: cập nhật `Appointment` sang `completed` và chèn bản ghi `MedicalRecord`. Nếu một trong hai bước thất bại (ví dụ lịch hẹn vừa bị hủy hoặc lỗi ghi), transaction tự rollback để không sinh ra ca khám hoàn tất mà rỗng bệnh án.
2. **Hỏi:** *Làm sao ngăn bác sĩ A mở xem hoặc sửa bệnh án của bệnh nhân do bác sĩ B khám?*
   - **Trả lời:** Ngoài middleware `authorizeRoles('doctor', 'admin')`, ở trong controller em kiểm tra quyền sở hữu `String(appointment.doctorId) !== req.user.id` (khi tạo/sửa) và hàm `canReadRecord` (khi đọc), nếu không khớp trả ngay `403 Forbidden`.
3. **Hỏi:** *Lỗ hổng IDOR là gì và phân hệ của em phòng tránh nó ra sao?*
   - **Trả lời:** IDOR xảy ra khi người dùng đổi ID trên URL (ví dụ `/api/records/patient/<id_người_khác>`) để xem trộm hồ sơ. Em chặn bằng cách luôn lấy `req.user.id` từ JWT đã xác thực trên server rồi so khớp với `patientId`/`doctorId` của bản ghi, tuyệt đối không tin `userId` do client tự truyền lên.
4. **Hỏi:** *Ở màn hình Bàn làm việc Bác sĩ, `useMemo` được dùng ở đâu và có tác dụng gì?*
   - **Trả lời:** Dùng để tính thống kê ca khám (`stats`) và danh sách bệnh nhân sau lọc (`filteredPatients`). Khi bác sĩ gõ nội dung vào các ô triệu chứng/chẩn đoán làm component re-render liên tục, `useMemo` giúp không phải duyệt lại toàn bộ mảng hàng đợi một cách dư thừa.
5. **Hỏi:** *Khi bác sĩ bấm "Kê đơn thuốc" từ bàn khám, làm sao trang Kho dược biết sẵn đang kê cho bệnh nhân và bệnh án nào?*
   - **Trả lời:** Em điều hướng sang `/pharmacy?tab=prescribe&patientId=...&recordId=...` kèm `location.state`. Trang Kho dược đọc URL query params qua `useSearchParams` để tự mở đúng tab Kê đơn và điền sẵn dropdown bệnh nhân + bệnh án.

---

## PHẦN 4: THÀNH VIÊN 4 — VŨ NGỌC MAI
**Phân hệ đảm nhiệm:** Quản lý Kho Dược phẩm, Kê đơn thuốc động & Duyệt xuất kho.

### 4.1. Bản đồ file phụ trách
- **Backend:**
  - `server/models/Medicine.js`, `server/models/Prescription.js`
  - `server/controllers/medicineController.js`, `server/controllers/prescriptionController.js`
  - `server/routes/medicineRoutes.js`, `server/routes/prescriptionRoutes.js`
- **Frontend:**
  - `client/src/features/pharmacy/pharmacyApi.js`, `PharmacyInventoryPage.jsx`
  - `client/src/features/pharmacy/components/MedicineTable.jsx`, `MedicineFormModal.jsx`, `PrescriptionBuilder.jsx`, `PrescriptionList.jsx`, `PrintablePrescription.jsx`

### 4.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/medicines` | `optionalVerifyToken` | Tra cứu danh mục thuốc, lọc đơn vị, lọc sắp hết hàng, phân trang → `200` |
| `POST / PUT / DELETE` | `/api/medicines(/:id)` | `verifyToken`, `authorizeRoles('pharmacist', 'admin')` | Thêm, sửa giá/tồn kho, xóa thuốc → `201` / `200` / `403` / `409` |
| `GET` | `/api/prescriptions/patients` | `verifyToken`, `authorizeRoles('doctor', 'pharmacist', 'admin')` | Lấy danh sách bệnh nhân phục vụ chọn kê đơn → `200` |
| `POST` | `/api/prescriptions` | `verifyToken`, `authorizeRoles('doctor', 'admin')` | Kê đơn thuốc (tính tiền trên server, gắn 2 chiều với `MedicalRecord`) → `201` / `400` / `409` |
| `GET` | `/api/prescriptions(/:id)` | `verifyToken` | Xem danh sách/chi tiết đơn thuốc (lọc theo đúng vai trò `patient`/`doctor`/`pharmacist`/`admin`) → `200` / `403` |
| `PATCH` | `/api/prescriptions/:id/dispense` | `verifyToken`, `authorizeRoles('pharmacist', 'admin')` | Duyệt xuất kho & trừ tồn kho nguyên tử bằng Transaction → `200` / `404` / `409` |

### 4.3. Kiến thức cốt lõi cần nắm vững
1. **Thiết kế Snapshot trong Embedded Subdocument (`Prescription.js`):**
   - Trong `prescriptionItemSchema`, ngoài `medicineId` (tham chiếu sang `Medicine`), đơn thuốc còn lưu cứng `medicineName`, `unit`, `unitPrice`, `subTotal`.
   - **Tại sao không chỉ lưu `medicineId` rồi `populate` ra đơn giá?** Vì trong thực tế giá thuốc thay đổi theo thời gian (ví dụ tháng sau tăng từ 2.000đ lên 2.500đ) hoặc thuốc ngừng kinh doanh. Lưu snapshot đảm bảo **đơn thuốc lịch sử luôn giữ nguyên giá và tổng tiền tại thời điểm bác sĩ kê**.
   - **Bảo mật tính tiền:** Dù Frontend dùng `useMemo` tính nhẩm `totalAmount` cho bác sĩ xem trước, Backend (`createPrescription`) **luôn tự truy vấn `Medicine` trong DB để tự tính lại `unitPrice`, `subTotal` và `totalAmount`**, tuyệt đối không tin số tiền client gửi lên!
2. **Trừ tồn kho nguyên tử bằng MongoDB Transaction + Conditional Update (`dispensePrescription`):**
   - Khi Dược sĩ bấm *Duyệt xuất kho*, code chạy trong `session.withTransaction`:
     ```js
     const updatedMed = await Medicine.findOneAndUpdate(
       { _id: item.medicineId, stockQuantity: { $gte: item.quantity } },
       { $inc: { stockQuantity: -item.quantity } },
       { new: true, session }
     );
     ```
   - **Điểm đắt giá cần giải thích khi vấn đáp:**
     - Điều kiện `stockQuantity: { $gte: item.quantity }` nằm ngay trong câu lệnh `findOneAndUpdate` kết hợp toán tử nguyên tử `$inc` giúp **không bao giờ bị âm kho** kể cả khi 2 dược sĩ cùng duyệt 2 đơn cùng lúc.
     - Nếu đơn có 3 loại thuốc, thuốc 1 và 2 đủ tồn nhưng thuốc 3 thiếu, lệnh `throw error` bên trong `withTransaction` sẽ **rollback lại thuốc 1 và thuốc 2**, đảm bảo kho không bị lệch!
     - Kiểm tra `if (prescription.isDispensed)` trả `409 Conflict` để chống trừ kho 2 lần cho cùng 1 đơn.
3. **Liên kết 2 chiều `Prescription` ↔ `MedicalRecord`:**
   - Khi kê đơn có chọn `recordId`, server dùng Transaction cập nhật `MedicalRecord.prescriptionId = prescriptionId` với điều kiện `prescriptionId: null` để đảm bảo 1 bệnh án không bị kê đè 2 đơn trùng.
4. **Kỹ thuật Frontend (`PrescriptionBuilder.jsx`, `PharmacyInventoryPage.jsx`, `PrintablePrescription.jsx`):**
   - **Dynamic Form Array:** State `items` là mảng các dòng thuốc; thêm/xóa/cập nhật từng dòng bất biến bằng `.map()` / `.filter()`.
   - **`useMemo`:** Tính tổng tiền `totalAmount`, lọc danh sách thuốc còn tồn (`availableMedicines`), đếm số đơn chờ xuất (`pendingCount`).
   - **Liên thông từ TV 3:** Đọc `tab`, `patientId`, `recordId` qua `useSearchParams()` và `location.state`, tự động mở tab `prescribe`, chọn sẵn bệnh nhân và nạp danh sách bệnh án chưa có đơn thuốc.
   - **In đơn thuốc PDF:** Sử dụng `window.print()` kết hợp Tailwind `print:hidden` (ẩn thanh điều hướng, bảng lọc, footer) để trình duyệt xuất đúng khổ phiếu đơn thuốc sạch đẹp.

### 4.4. Liên kết với các phân hệ khác
- Nhận `patientId` và `recordId` từ **TV 3 (`DoctorWorkspacePage`)** ngay sau khi bác sĩ lập xong bệnh án.
- Tách bạch rõ vai trò trên cùng 1 trang `/pharmacy`: **Bác sĩ** thấy tab *Kho thuốc* + *Kê đơn thuốc* + *Đơn thuốc của mình*; **Dược sĩ** thấy tab *Kho thuốc (có quyền thêm/sửa/xóa)* + *Duyệt & Xuất kho*; **Admin** có toàn quyền.

### 4.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 4)
1. **Hỏi:** *Nếu 1 đơn thuốc có 3 thuốc, trừ xong thuốc 1 và thuốc 2 rồi mới phát hiện thuốc 3 không đủ tồn kho thì hệ thống xử lý thế nào?*
   - **Trả lời:** Toàn bộ vòng lặp trừ kho và đánh dấu `isDispensed = true` nằm trong **MongoDB Transaction (`session.withTransaction`)**. Khi thuốc 3 không thỏa `stockQuantity >= item.quantity`, hàm ném lỗi `409` khiến MongoDB tự **rollback** hoàn trả số lượng của thuốc 1 và thuốc 2 về như cũ.
2. **Hỏi:** *Tại sao khi lưu đơn thuốc lại lưu cả `unitPrice` và `medicineName` vào trong `items` dù đã có `medicineId`?*
   - **Trả lời:** Đây là kỹ thuật lưu **snapshot dữ liệu giao dịch**. Nếu sau này dược sĩ cập nhật giá thuốc mới hoặc xóa thuốc khỏi danh mục, các đơn thuốc cũ đã xuất vẫn giữ đúng tên thuốc và đơn giá tại thời điểm kê đơn.
3. **Hỏi:** *Nếu người xấu dùng DevTools/Postman sửa tổng tiền đơn thuốc thành `0 đ` rồi gửi `POST /api/prescriptions` thì có lừa được hệ thống không?*
   - **Trả lời:** Không. Backend không lấy giá từ `req.body`; `createPrescription` luôn tự truy vấn `Medicine` từ CSDL theo `medicineId`, lấy `price` chuẩn trong DB để tính `subTotal` và `totalAmount`.
4. **Hỏi:** *Tại sao `GET /api/medicines` dùng `optionalVerifyToken` thay vì `verifyToken`?*
   - **Trả lời:** Để hỗ trợ vừa cho tra cứu danh mục thuốc công khai (không cần đăng nhập), vừa nhận diện được vai trò khi đã đăng nhập (`pharmacist`/`doctor`/`admin`) để hiển thị thêm thông tin tồn kho chi tiết và quyền thao tác kho.
5. **Hỏi:** *Làm thế nào em in được đơn thuốc đẹp mà không bị dính thanh Navbar hay nút bấm lên bản in?*
   - **Trả lời:** Dùng CSS Media Query `@media print` thông qua tiện ích `print:hidden` của Tailwind trên Navbar, Footer và các khung tab; chỉ giữ lại component `PrintablePrescription` khi gọi `window.print()`.

---

## PHẦN 5: THÀNH VIÊN 5 — NGUYỄN THÙY LINH
**Phân hệ đảm nhiệm:** Diễn đàn Hỏi - Đáp Y tế Cộng đồng & Hệ thống Đánh giá Bác sĩ xác thực.

### 5.1. Bản đồ file phụ trách
- **Backend:**
  - `server/models/Discussion.js`, `server/models/Review.js`
  - `server/controllers/communityController.js`
  - `server/routes/discussionRoutes.js`
- **Frontend:**
  - `client/src/features/community/QnAPage.jsx`, `QuestionCard.jsx`, `QuestionFormModal.jsx`, `QuestionDetailModal.jsx`, `DoctorAnswerBadge.jsx`, `DoctorReviewsTab.jsx`, `AppointmentHistory.jsx`, `ReviewModal.jsx`, `StarRating.jsx`

### 5.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/discussions` | Public | Lấy danh sách câu hỏi có tìm kiếm, lọc chuyên khoa, phân trang → `200` |
| `POST` | `/api/discussions` | `verifyToken` | Đăng câu hỏi sức khỏe mới (hỗ trợ chế độ ẩn danh `isAnonymous`) → `201` / `400` |
| `GET` | `/api/discussions/:id` | Public | Xem chi tiết câu hỏi + bình luận, đồng thời tăng `views` → `200` / `404` |
| `DELETE` | `/api/discussions/:id` | `verifyToken` | Xóa câu hỏi (chỉ chính tác giả hoặc `admin`) → `200` / `403` / `404` |
| `POST` | `/api/discussions/:id/comments` | `verifyToken` | Gửi bình luận/tư vấn; server tự gắn `isDoctorAnswer = (req.user.role === 'doctor')` → `201` |
| `PATCH` | `/api/discussions/:id/like` | `verifyToken` | Toggle Like (thích / bỏ thích theo `req.user.id`) → `200` |
| `GET` | `/api/discussions/my-appointments` | `verifyToken` | Trả lịch sử khám của bệnh nhân kèm cờ `hasMedicalRecord`, `isReviewed`, `canReview` → `200` |
| `GET` | `/api/discussions/reviews` | Public | Danh sách đánh giá bác sĩ toàn hệ thống → `200` |
| `GET` | `/api/discussions/reviews/doctor/:doctorId` | Public | Đánh giá riêng của 1 bác sĩ → `200` |
| `POST` | `/api/discussions/reviews` | `verifyToken` | Gửi đánh giá 1–5 sao (chống spam 3 lớp + tính lại `averageRating` cho bác sĩ) → `201` / `400` / `403` / `409` |

### 5.3. Kiến thức cốt lõi cần nắm vững
1. **Hệ thống chống đánh giá ảo / spam 3 lớp (`createReview` trong `communityController.js`):**
   - **Lớp 1 (Xác thực chính chủ ca khám):** Tìm `Appointment` theo `appointmentId`, kiểm tra `appointment.patientId.toString() === req.user.id` → nếu không khớp trả `403 Forbidden`.
   - **Lớp 2 (Xác thực đã khám thật):** Bắt buộc `appointment.status === 'completed'` **VÀ** kiểm tra `await MedicalRecord.exists({ appointmentId, patientId, doctorId })` → không thể đánh giá ca chỉ mới đặt hoặc đã hủy hoặc chưa có bệnh án từ bác sĩ!
   - **Lớp 3 (Chống đánh giá lặp):** Kiểm tra `Review.findOne({ appointmentId })` kết hợp **Unique Index `appointmentId: unique: true`** trên `Review` Model; nếu gửi 2 lần (hoặc bấm đúp nhanh) bắt lỗi `E11000` trả `409 Conflict`.
2. **Thuật toán tự động cập nhật điểm uy tín Bác sĩ:**
   - Ngay sau khi lưu `Review` mới, truy vấn tất cả review của bác sĩ đó → tính `reviewCount` và `averageRating = Number((totalStars / reviewCount).toFixed(1))` → cập nhật ngay vào `DoctorProfile` để điểm sao ở Trang chủ (TV 1), Danh sách bác sĩ và Chi tiết bác sĩ tự động đổi theo thời gian thực.
3. **Nhận diện huy hiệu Bác sĩ trả lời (`isDoctorAnswer`) & Toggle Like:**
   - Trong `addComment`, cờ `isDoctorAnswer` được **server tự tính** bằng `req.user.role === 'doctor'`, tuyệt đối không lấy từ `req.body` (chống bệnh nhân tự giả mạo huy hiệu Bác sĩ!).
   - Trong `toggleLike`, lưu mảng `likes: [ObjectId]`: nếu `req.user.id` đã có trong mảng thì gỡ ra (bỏ thích), chưa có thì thêm vào → mỗi người chỉ tối đa 1 lượt thích/câu hỏi.
4. **Thứ tự định nghĩa Route trong Express (`discussionRoutes.js`):**
   - Các route tĩnh `/my-appointments`, `/reviews`, `/reviews/doctor/:doctorId` **bắt buộc phải đặt phía trên** `/:id`. Nếu đặt dưới `/:id`, khi gọi `GET /api/discussions/reviews`, Express sẽ nhầm chữ `"reviews"` là giá trị của tham số `:id` rồi gây lỗi `CastError`.
5. **Kỹ thuật Frontend tối ưu trải nghiệm (`QnAPage.jsx`, `DoctorReviewsTab.jsx`):**
   - **Prefetch ngầm (`silent = true`):** Khi mới vào `/community`, chạy ngầm `fetchReviews(true)` và `fetchMyAppointments(true)` (riêng bệnh nhân) để số badge trên các tab hiện đúng ngay lập tức mà không hiện spinner chớp giật.
   - **Phân quyền giao diện:** Tài khoản nhân sự (`doctor`/`pharmacist`/`admin`) ẩn tab *Lịch sử khám của tôi*, không gọi thừa API `/my-appointments`, tập trung vào đọc và trả lời câu hỏi y khoa.
   - **`useDebounce` + `useMemo`:** Tìm kiếm câu hỏi mượt mà 400ms; `DoctorReviewsTab` dùng `useMemo` gom thống kê sao (5★ → 1★) theo từng bác sĩ.

### 5.4. Liên kết với các phân hệ khác
- Lấy danh mục chuyên khoa động từ `/api/specialties` (**TV 1**).
- Kiểm tra chéo dữ liệu `Appointment` (**TV 2**) và `MedicalRecord` (**TV 3**) để xác định `canReview` cho từng ca khám.
- Ghi ngược `averageRating` và `reviewCount` sang `DoctorProfile` (**TV 1**).

### 5.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 5)
1. **Hỏi:** *Làm sao hệ thống đảm bảo một người chưa từng đi khám không thể vào đánh giá 1 sao phá hoại bác sĩ?*
   - **Trả lời:** Em áp dụng cơ chế kiểm tra 3 lớp ở backend `createReview`: (1) phải đúng `patientId` sở hữu `appointmentId`, (2) lịch hẹn phải có `status === 'completed'` **và** tồn tại `MedicalRecord` thật do bác sĩ lập, (3) mỗi `appointmentId` chỉ được đánh giá đúng 1 lần nhờ `unique: true` trên schema `Review`.
2. **Hỏi:** *Trong `discussionRoutes.js`, nếu đổi chỗ `router.get('/reviews', ...)` xuống dưới `router.get('/:id', ...)` thì điều gì sẽ xảy ra?*
   - **Trả lời:** Express khớp route từ trên xuống dưới, nên URL `/api/discussions/reviews` sẽ rơi vào `/:id` với `req.params.id = 'reviews'`. Khi Mongoose chạy `findById('reviews')` sẽ văng `CastError` vì `"reviews"` không phải ObjectId hợp lệ.
3. **Hỏi:** *Làm sao ngăn bệnh nhân tự sửa request gửi `isDoctorAnswer: true` để hiện huy hiệu "Bác sĩ trả lời"?*
   - **Trả lời:** Backend hoàn toàn bỏ qua `isDoctorAnswer` từ `req.body` mà tự xác định `const isDoctorAnswer = req.user.role === 'doctor'` dựa trên `req.user` đã được `verifyToken` xác thực từ JWT và CSDL.
4. **Hỏi:** *Tại sao khi bật chế độ "Đăng ẩn danh", thông tin tác giả vẫn lưu `authorId` trong MongoDB?*
   - **Trả lời:** Vẫn phải lưu `authorId` trong DB để xác định quyền xóa câu hỏi của chính tác giả và phục vụ quản trị khi có vi phạm; chỉ khi trả JSON về cho người xem khác, controller mới che tên thành `"Bệnh nhân ẩn danh"` nếu `isAnonymous === true`.
5. **Hỏi:** *Em xử lý thế nào để số lượng trên badge các tab hiển thị đúng ngay khi vừa mở trang mà không bị chớp màn hình?*
   - **Trả lời:** Em thêm cờ `silent = true` cho `fetchReviews` và `fetchMyAppointments` để gọi ngầm trong `useEffect` khởi tạo trang (chỉ cập nhật state dữ liệu, không bật `setLoading(true)`). Đồng thời chặn không gọi `fetchMyAppointments` nếu là tài khoản nhân sự nội bộ.

---

## PHẦN 6: THÀNH VIÊN 6 — NGUYỄN BÌNH MINH
**Phân hệ đảm nhiệm:** Quản trị Admin (Aggregation Pipeline, RBAC 4 vai trò) & Trợ lý AI Chatbot Đặt lịch.

### 6.1. Bản đồ file phụ trách
- **Backend — Quản trị & Hạ tầng DB:**
  - `server/controllers/adminController.js`, `server/routes/adminRoutes.js`
  - `server/config/db.js` (cơ chế DNS fallback `8.8.8.8`/`1.1.1.1` cho `mongodb+srv://`)
  - `server/scripts/seedAdminAnalyticsData.js`
- **Backend — Trợ lý AI Chatbot:**
  - `server/controllers/chatController.js`, `server/routes/chatRoutes.js`
  - `server/services/openRouterClient.js`, `chatTools.js`, `chatSearchTokens.js`, `chatPrivacy.js`, `chatSelectionIntent.js`, `availabilityService.js`, `slotPolicy.js`
  - `server/scripts/testChatFlow.js`
- **Frontend:**
  - `client/src/hooks/useFetch.js`
  - `client/src/features/admin/` (`adminApi.js`, `AdminDashboardPage.jsx`, `AccountTable.jsx`, `AnalyticsFilter.jsx`, `ConfirmStatusModal.jsx`, `DashboardState.jsx`, `RevenueBySpecialty.jsx`, `StaffScheduleModal.jsx`, `StatsCard.jsx`, `UserFormModal.jsx`, `UserManagementTab.jsx`)
  - `client/src/features/chatbot/` (`ChatWidget.jsx`, `resolveChatSelection.js`)

### 6.2. Các API & Quyền truy cập
| Method | Endpoint | Middleware | Chức năng & Mã HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/analytics?from=&to=` | `verifyToken`, `authorizeRoles('admin')` | Thống kê doanh thu, ca khám hoàn tất, cơ cấu người dùng, doanh thu theo chuyên khoa → `200` / `400` |
| `GET / POST / PUT` | `/api/admin/users(/:id)` | `verifyToken`, `authorizeRoles('admin')` | Tìm kiếm, lọc vai trò, tạo/sửa tài khoản nhân sự & hồ sơ bác sĩ → `200` / `201` / `409` |
| `PATCH` | `/api/admin/users/:id/status` | `verifyToken`, `authorizeRoles('admin')` | Khóa / Mở khóa tài khoản (`isActive`) → `200` / `400` |
| `GET` | `/api/admin/users/:id/schedule` | `verifyToken`, `authorizeRoles('admin')` | Xem lịch làm việc theo tuần và lịch đặt theo ngày của bác sĩ → `200` |
| `POST` | `/api/chat/messages` | `limit` (15 req/phút/IP) | Gửi tin nhắn tới Trợ lý AI (Tool Calling tra cứu lịch thật) → `200` / `400` / `429` |
| `POST` | `/api/chat/availability/pages` | `limit` | Phân trang "Xem thêm" lịch trống từ cursor đã ký HMAC → `200` |
| `POST` | `/api/chat/availability/selections` | `limit`, `verifyToken`, `authorizeRoles('patient')` | Chọn 1 ca trống hợp lệ, cấp `holdToken` có thời hạn → `200` / `410` |
| `POST` | `/api/chat/availability/holds` | `limit`, `verifyToken`, `authorizeRoles('patient')` | Giữ chỗ thật (tái sử dụng `appointmentController.holdSlot`) → `201` / `409` / `410` |
| `POST` | `/api/chat/availability/alternatives` | `limit`, `verifyToken`, `authorizeRoles('patient')` | Tự gợi ý ca trống thay thế khi ca vừa chọn bị người khác đặt mất (`409`) → `200` |

### 6.3. Kiến thức cốt lõi cần nắm vững
1. **MongoDB Aggregation Pipeline (`getAnalytics` trong `adminController.js`):**
   - Hiểu từng giai đoạn (stage) trong pipeline tính doanh thu theo chuyên khoa:
     - **`$match`**: Lọc sớm ngay từ đầu các lịch hẹn nằm trong khoảng ngày `from..to`, `status: 'completed'` và `paymentStatus: 'paid'` để giảm lượng dữ liệu phải xử lý.
     - **`$lookup` (2 tầng)**: JOIN `appointments.doctorProfileId` → `doctorprofiles._id`, rồi JOIN `doctorProfile.specialtyId` → `specialties._id`.
     - **`$unwind` với `preserveNullAndEmptyArrays: true`**: Trải mảng kết quả `$lookup` thành object, nhưng vẫn giữ lại bản ghi nếu chẳng may thiếu profile/chuyên khoa (gán vào `'Chưa phân loại'` nhờ `$ifNull`).
     - **`$group`**: Gom theo tên chuyên khoa, tính tổng tiền `{ $sum: '$fee' }` và đếm số ca `{ $sum: 1 }`.
     - **`$sort` & `$project`**: Sắp xếp doanh thu giảm dần và định dạng lại JSON gọn gàng.
   - Chạy song song 6 truy vấn thống kê bằng **`Promise.all([...])`** thay vì `await` tuần tự để rút ngắn thời gian phản hồi.
   - Xử lý mốc ngày đầu tháng (`getMonthStart`) và hôm nay (`getToday`) theo **giờ Việt Nam (`vietnamDate`)** để báo cáo không bị lệch ngày lúc 00:00–07:00 sáng theo UTC.
2. **Quản trị nhân sự RBAC & Khóa tài khoản tức thời:**
   - Gắn `router.use(verifyToken, authorizeRoles('admin'))` ngay đầu `adminRoutes.js` để bảo vệ 100% endpoint quản trị.
   - Khi Admin bấm khóa 1 tài khoản (`isActive: false`), `verifyToken` kiểm tra `isActive` trực tiếp từ MongoDB nên người bị khóa mất quyền ngay ở request kế tiếp.
   - Chặn các thao tác nguy hiểm: không cho Admin tự khóa tài khoản của chính mình hoặc tự hạ quyền Admin cuối cùng.
3. **Kiến trúc Trợ lý AI Chatbot Đặt lịch an toàn (LLM Function Calling):**
   - **Tại sao AI không bị "ảo giác" (hallucination) bịa ra lịch trống?** Vì trong `chatController.js`, LLM (OpenRouter) được ép dùng cơ chế **Tool Calling (`schemas`)**: AI chỉ trích xuất bộ lọc (tên bác sĩ, chuyên khoa, ngày, buổi sáng/chiều, mức phí) rồi gọi hàm `execute('find_available_doctors', ...)` đọc dữ liệu thật từ MongoDB (`availabilityService.js`).
   - **4 lớp bảo mật nổi bật của Chatbot:**
     1. **Rate Limiting (`chatRoutes.js`):** Giới hạn tối đa 15 request/phút theo từng IP (vượt ngưỡng trả `429 Too Many Requests`), chống spam làm tốn quota API AI.
     2. **Lọc dữ liệu nhạy cảm (`chatPrivacy.js`):** Chặn không gửi mật khẩu, JWT, số CCCD hay bệnh án lên mô hình AI bên ngoài.
     3. **Chữ ký HMAC (`chatSearchTokens.js`):** Mọi `optionId`, `cursor` phân trang và `holdToken` gửi xuống trình duyệt đều được ký mã hóa phía server. Nếu người dùng sửa giá khám hay đổi `doctorId` trên DevTools, chữ ký sẽ sai và server từ chối ngay.
     4. **Tách biệt trách nhiệm:** AI chỉ hỗ trợ tra lịch, chọn ca và tạo lệnh giữ chỗ (`holdSlot` dùng chung với TV 2) rồi chuyển bệnh nhân sang màn hình `BookingPage` bước 3 (qua Redux) để **chính bệnh nhân tự kiểm tra và xác nhận** — AI không bao giờ tự ý xác nhận thanh toán.
   - **Xử lý xung đột mượt mà:** Nếu khi bấm giữ chỗ bị `409 Conflict` (có người khác vừa nhanh tay đặt mất), `ChatWidget` tự gọi `/api/chat/availability/alternatives` để gợi ý ngay các ca trống khác gần nhất của bác sĩ đó.
4. **Custom Hook `useFetch` (`client/src/hooks/useFetch.js`) & `db.js` DNS Fallback:**
   - `useFetch(url)` gói gọn 3 state `data`, `loading`, `error` và hàm `refetch` bằng `useCallback` + `useEffect`, giúp `AdminDashboardPage` tự tải lại báo cáo mỗi khi đổi bộ lọc ngày `from`/`to`.
   - `db.js` tự bắt lỗi phân giải SRV DNS (`mongodb+srv://`) trên mạng trường/ISP chặn DNS và tự thử lại với `8.8.8.8` / `1.1.1.1`.

### 6.4. Liên kết với các phân hệ khác
- Thống kê trực tiếp dữ liệu từ `Appointment` (**TV 2**), `DoctorProfile`/`Specialty` (**TV 1**) và `User`.
- Quản lý tài khoản & khóa/mở khóa ảnh hưởng trực tiếp tới quyền đăng nhập của cả 4 vai trò.
- Trợ lý Chatbot tái sử dụng `holdSlot` (**TV 2**) và đẩy state sang `bookingSlice` để nối liền mạch vào Bước 3 Đặt lịch; đồng thời tự ẩn khỏi giao diện khi tài khoản nhân sự (`doctor`, `pharmacist`, `admin`) đăng nhập.

### 6.5. Câu hỏi vấn đáp tủ & Gợi ý trả lời (TV 6)
1. **Hỏi:** *Tại sao trong `getAnalytics` em dùng MongoDB Aggregation Pipeline thay vì `Appointment.find()` kéo hết về Node.js rồi dùng vòng lặp `for` cộng tay?*
   - **Trả lời:** Kéo hàng chục nghìn lịch hẹn về RAM của Node.js rất tốn băng thông và bộ nhớ. Aggregation Pipeline cho phép MongoDB lọc (`$match`), JOIN (`$lookup`) và cộng dồn (`$group`) ngay tại tầng CSDL, chỉ trả về vài dòng kết quả tổng hợp cực nhẹ.
2. **Hỏi:** *Tham số `preserveNullAndEmptyArrays: true` trong `$unwind` có ý nghĩa gì?*
   - **Trả lời:** Mặc định `$unwind` sẽ loại bỏ luôn bản ghi nếu mảng kết quả `$lookup` bị rỗng. Bật `preserveNullAndEmptyArrays: true` kết hợp `$ifNull` đảm bảo nếu có lịch hẹn chưa gắn chuyên khoa thì vẫn được giữ lại ở nhóm *"Chưa phân loại"* chứ không làm hụt tổng doanh thu.
3. **Hỏi:** *Làm sao đảm bảo AI Chatbot không bịa ra bác sĩ hoặc khung giờ không tồn tại?*
   - **Trả lời:** Em dùng cơ chế Function Calling (Tool Calling): system prompt bắt buộc AI gọi tool `find_available_doctors` đọc lịch trực tiếp từ MongoDB. Danh sách nút chọn ca ở Frontend được dựng từ mảng `options` thật do server ký HMAC trả về chứ không parse chữ của AI.
4. **Hỏi:** *Tại sao Chatbot cần ký `optionId` và `holdToken` bằng HMAC (`chatSearchTokens.js`)?*
   - **Trả lời:** Để đảm bảo tính toàn vẹn và thời hạn của lựa chọn. Người dùng không thể giả mạo `optionId` để đặt vào ca không mở lịch, và nếu để quá hạn chọn, server trả `410 Gone` yêu cầu tra lịch mới.
5. **Hỏi:** *Khi Admin khóa tài khoản một nhân viên đang đăng nhập sẵn trên máy khác, họ có tiếp tục dùng được hệ thống với JWT cũ không?*
   - **Trả lời:** Không. Vì `verifyToken` trong `server/middlewares/auth.js` kiểm tra lại trường `isActive` mới nhất từ MongoDB trên mỗi request, nên ngay lập tức trả về `401 Unauthorized` và buộc đăng xuất.

---

## PHẦN 7: KỊCH BẢN DEMO LIÊN HOÀN 4 VAI TRÒ KHI BẢO VỆ (5–7 PHÚT)

Để buổi bảo vệ mạch lạc và thể hiện rõ sự gắn kết của cả 6 thành viên, nhóm nên chạy đúng 1 kịch bản xuyên suốt theo vòng đời 1 bệnh nhân:

1. **Bước 1 — Khách vãng lai & Bệnh nhân (TV 1 + TV 2):**
   - Mở `http://localhost:5173` (chưa đăng nhập): chỉ ra giao diện phòng khám thương mại, menu chỉ hiện 4 mục công khai, gõ tìm bác sĩ ngay ở Hero → lọc chuyên khoa ở `/doctors` (TV 1), bấm vào 1 bác sĩ xem chi tiết và bấm thẳng vào 1 khung giờ tuần để nhảy sang Bước 2.
   - Đăng nhập **Bệnh nhân** (`benhnhan@gmail.com` / `123456`): mở Trợ lý Chatbot hỏi lịch trống (TV 6) hoặc chọn slot trên `/booking` → giữ chỗ 5 phút (thấy bộ đếm ngược `useCountdown`, mở thêm tab ẩn danh đặt trùng cùng slot để chứng minh `409 Conflict` nếu giảng viên muốn xem) → xác nhận giữ lịch và in phiếu hẹn điện tử (TV 2).
2. **Bước 2 — Bác sĩ khám bệnh & kê đơn (TV 3 + TV 4):**
   - Đăng xuất → đăng nhập **Bác sĩ** (`lanhieu.nguyen@medcare.vn` / `123456`): hệ thống tự chuyển thẳng vào `/examination` (Navbar tự ẩn mục Đặt lịch và Quản trị, ẩn Trợ lý Chatbot).
   - Tiếp nhận ca khám vừa đặt (`confirmed` → `in_progress`), lập hồ sơ bệnh án điện tử (`completed` trong Transaction) → bấm nút **Kê đơn thuốc** để tự mở sang `/pharmacy?tab=prescribe` với bệnh nhân & bệnh án đã điền sẵn (TV 3 → TV 4) → thêm 2 loại thuốc, thấy tổng tiền tự tính và lưu đơn.
3. **Bước 3 — Dược sĩ duyệt xuất kho (TV 4):**
   - Đăng xuất → đăng nhập **Dược sĩ** (`duocsi.mai@medcare.vn` / `123456`): hệ thống tự vào `/pharmacy`.
   - Kiểm tra tồn kho thuốc trước khi duyệt → bấm **Duyệt xuất kho** đơn vừa kê → chứng minh số lượng tồn kho giảm chính xác và bấm in đơn thuốc PDF.
4. **Bước 4 — Bệnh nhân đánh giá & Bác sĩ trả lời Hỏi - Đáp (TV 5):**
   - Đăng nhập lại **Bệnh nhân** → vào `/community`: mở tab *Lịch sử khám của tôi* thấy ca vừa hoàn tất đã mở nút đánh giá → gửi đánh giá 5 sao → quay lại trang Bác sĩ thấy điểm sao/số lượt đã tự cập nhật; gửi 1 câu hỏi ẩn danh rồi đăng nhập Bác sĩ trả lời để hiện huy hiệu xác thực.
5. **Bước 5 — Quản trị viên xem thống kê & quản trị nhân sự (TV 6):**
   - Đăng nhập **Quản trị viên** (`admin@medcare.vn` / `123456`): hệ thống tự vào `/admin`.
   - Lọc khoảng ngày xem doanh thu dịch vụ dự kiến theo chuyên khoa (đã cộng thêm ca vừa hoàn tất), chuyển sang tab *Quản lý nhân sự và tài khoản* giới thiệu tạo/khóa tài khoản và xem lịch làm việc bác sĩ.

---

*Chúc cả 6 thành viên Nhóm 6 nắm thật vững kiến thức và bảo vệ đồ án đạt điểm tối đa!*
