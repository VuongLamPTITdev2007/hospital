const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');

// Load biến môi trường
dotenv.config();

// Khởi tạo Express
const app = express();

// Tin cậy reverse proxy khi deploy cloud (Render/Railway) để rate-limit đọc đúng IP thật
app.set('trust proxy', 1);

// Kết nối Cơ sở dữ liệu MongoDB
connectDB();

// Danh sách origin được phép gọi API (hỗ trợ cả local dev lẫn domain deploy)
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.RENDER_EXTERNAL_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Kiểm tra sức khỏe API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'MedCare API Server is up and running!',
    timestamp: new Date().toISOString()
  });
});

// Nạp đầy đủ Routes của cả 6 phân hệ MedCare
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/specialties', require('./routes/specialtyRoutes'));       // TV 1: Chuyên khoa
app.use('/api/doctors', require('./routes/doctorRoutes'));               // TV 1: Bác sĩ
app.use('/api/appointments', require('./routes/appointmentRoutes'));     // TV 2: Đặt lịch & Giữ chỗ 5p
app.use('/api/records', require('./routes/medicalRecordRoutes'));        // TV 3: Khám bệnh & Bệnh án EHR
app.use('/api/medicines', require('./routes/medicineRoutes'));           // TV 4: Kho thuốc
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'));   // TV 4: Kê đơn thuốc
app.use('/api/discussions', require('./routes/discussionRoutes'));       // TV 5: Hỏi - Đáp & Đánh giá
app.use('/api/admin', require('./routes/adminRoutes'));                  // TV 6: Quản trị Admin & Analytics
app.use('/api/chat', require('./routes/chatRoutes'));                    // TV 6: AI Chatbot Đặt Lịch

// Xử lý 404 cho các đường dẫn API không tồn tại
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy tài nguyên API tại đường dẫn: ${req.originalUrl}`
  });
});

// Phục vụ giao diện React (client/dist) trên cùng 1 domain khi triển khai production
const clientDistPath = path.resolve(__dirname, '../client/dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(clientIndexPath);
  });
} else {
  app.use('*', (req, res) => {
    res.status(404).json({
      success: false,
      message: `Không tìm thấy tài nguyên API tại đường dẫn: ${req.originalUrl}`
    });
  });
}

// Middleware xử lý lỗi tập trung
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] MedCare backend running on http://localhost:${PORT}`);
});
