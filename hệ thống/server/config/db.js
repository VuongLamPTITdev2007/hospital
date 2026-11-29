const dns = require('node:dns');
const mongoose = require('mongoose');

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

const isSrvDnsError = (error) =>
  /querySrv/i.test(error?.message || '') ||
  ['ECONNREFUSED', 'ETIMEOUT', 'EREFUSED'].includes(error?.code);

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medcare_db';
  const connectOptions = { serverSelectionTimeoutMS: 5000 };

  try {
    const conn = await mongoose.connect(mongoUri, connectOptions);
    console.log(`[MongoDB] Kết nối CSDL thành công tới: ${conn.connection.host}`);
  } catch (error) {
    if (mongoUri.startsWith('mongodb+srv://') && isSrvDnsError(error)) {
      try {
        console.warn('[MongoDB] Lỗi phân giải DNS SRV mặc định, đang thử lại với DNS 8.8.8.8 / 1.1.1.1...');
        dns.setServers(FALLBACK_DNS_SERVERS);
        const conn = await mongoose.connect(mongoUri, connectOptions);
        console.log(`[MongoDB] Kết nối CSDL thành công tới: ${conn.connection.host}`);
        return;
      } catch (retryError) {
        console.warn(`[MongoDB] Cảnh báo: Chưa kết nối được MongoDB (${retryError.message}).`);
        console.warn('[MongoDB] Máy chủ Express vẫn tiếp tục chạy ổn định với dữ liệu Bác sĩ Hà Nội.');
        return;
      }
    }

    console.warn(`[MongoDB] Cảnh báo: Chưa kết nối được MongoDB (${error.message}).`);
    console.warn('[MongoDB] Máy chủ Express vẫn tiếp tục chạy ổn định với dữ liệu Bác sĩ Hà Nội.');
    // Tuyệt đối không gọi process.exit(1) để giữ server luôn hoạt động
  }
};

module.exports = connectDB;
