const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const errorHandler = require('../middlewares/errorHandler');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const chatRoutes = require('../routes/chatRoutes');
const { beginSearch, signSearchResult } = require('../services/chatSearchTokens');
const { schemas, execute, readSelectionIntent } = require('../services/chatTools');
const { validDate, validSlot } = require('../services/slotPolicy');

const request = (baseUrl, routePath, { method = 'GET', token, body } = {}) =>
  new Promise((resolve, reject) => {
    const url = new URL(routePath, baseUrl);
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });

const run = async () => {
  let server;
  let appointmentId = null;

  try {
    await connectDB();
    assert.equal(mongoose.connection.readyState, 1, 'Không thể kết nối tới MongoDB để chạy testChatFlow.');

    const patients = await User.find({
      role: 'patient',
      isActive: { $ne: false }
    })
      .select('_id fullName email role')
      .limit(2)
      .lean();
    assert(patients.length >= 2, 'Cần ít nhất 2 tài khoản bệnh nhân đang hoạt động trong CSDL để test.');

    const secret = process.env.JWT_SECRET || 'medcare_super_secret_jwt_key_2026_vibecoding';
    const signPatientToken = (patient) =>
      jwt.sign(
        { id: patient._id, email: patient.email, role: patient.role, fullName: patient.fullName },
        secret,
        { expiresIn: '1h' }
      );
    const tokenPatient1 = signPatientToken(patients[0]);
    const tokenPatient2 = signPatientToken(patients[1]);

    const app = express();
    app.use(express.json());
    app.use('/api/chat', chatRoutes);
    app.use(errorHandler);

    server = await new Promise((resolve) => {
      const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    // 1. Kiểm tra 3 tool hiện hành và tool cũ đã bị loại bỏ
    const toolNames = schemas.map((item) => item.function.name);
    assert(toolNames.includes('find_available_doctors'), 'Thiếu schema tool find_available_doctors.');
    assert(toolNames.includes('search_doctors'), 'Thiếu schema tool search_doctors.');
    assert(toolNames.includes('select_displayed_slot'), 'Thiếu schema tool select_displayed_slot.');

    const foundDoctors = await execute('search_doctors', { query: 'Tim mạch' });
    assert(Array.isArray(foundDoctors.doctors) && foundDoctors.doctors.length > 0, 'Không tìm thấy bác sĩ Tim mạch.');

    const deprecatedResult = await execute('get_available_slots', {});
    assert(deprecatedResult.error, 'Tool cũ get_available_slots phải bị từ chối.');

    // 2. Tra lịch trống động với find_available_doctors (không hardcode ngày)
    const earliestResult = await execute('find_available_doctors', { query: 'Tim mạch', earliest: true });
    assert(
      Array.isArray(earliestResult.options) && earliestResult.options.length > 0,
      `Không có ca trống Tim mạch trong 30 ngày tới: ${JSON.stringify(earliestResult)}`
    );
    const chosen = earliestResult.options[0];
    assert(validDate(chosen.date), `Ngày trả về không hợp lệ: ${chosen.date}`);
    assert(validSlot(chosen.timeSlot), `Khung giờ chưa chuẩn hóa HH:mm-HH:mm: ${chosen.timeSlot}`);

    // 3. Kiểm tra nhận diện chọn ca bằng lời (select_displayed_slot) & chặn dữ liệu riêng tư (chatPrivacy)
    const parsedIntent = readSelectionIntent({ slotNumber: 1 });
    assert.deepEqual(parsedIntent, { slotNumber: 1 });

    const spokenRes = await request(baseUrl, '/api/chat/messages', {
      method: 'POST',
      body: { message: 'Mình chọn ca đầu tiên', hasDisplayedSlots: true }
    });
    assert.equal(spokenRes.status, 200, `Expected 200 for spoken selection, got ${spokenRes.status}`);
    assert.equal(spokenRes.body?.data?.selection?.slotNumber, 1);

    const privacyRes = await request(baseUrl, '/api/chat/messages', {
      method: 'POST',
      body: { message: 'Số điện thoại của tôi là 0912345678' }
    });
    assert.equal(privacyRes.status, 400, 'Tin nhắn chứa số điện thoại phải bị chatPrivacy chặn 400.');

    // 4. Kiểm tra luồng ký token giữ chỗ, bảo vệ quyền sở hữu (403) và chống trùng lịch (409)
    const search = beginSearch();
    const optionId = signSearchResult('chat-slot', search, chosen);

    const sel1 = await request(baseUrl, '/api/chat/availability/selections', {
      method: 'POST',
      token: tokenPatient1,
      body: { searchId: search.searchId, optionId }
    });
    assert.equal(sel1.status, 200, `Selection 1 failed: ${JSON.stringify(sel1.body)}`);
    const holdToken1 = sel1.body?.data?.holdToken;
    assert(holdToken1, 'Thiếu holdToken từ /selections.');

    const stolenHold = await request(baseUrl, '/api/chat/availability/holds', {
      method: 'POST',
      token: tokenPatient2,
      body: {
        holdToken: holdToken1,
        patientPhone: '0912345678',
        symptomsNote: 'Thử dùng token của tài khoản khác'
      }
    });
    assert.equal(stolenHold.status, 403, 'Tài khoản khác dùng holdToken của người khác phải bị chặn 403.');

    const hold1 = await request(baseUrl, '/api/chat/availability/holds', {
      method: 'POST',
      token: tokenPatient1,
      body: {
        holdToken: holdToken1,
        patientPhone: '0912345678',
        symptomsNote: 'Kiểm thử luồng đặt lịch chatbot'
      }
    });
    assert.equal(hold1.status, 201, `Giữ chỗ thất bại: ${JSON.stringify(hold1.body)}`);
    appointmentId = hold1.body?.data?.appointmentId;
    assert(appointmentId, 'Thiếu appointmentId sau khi giữ chỗ.');

    const sel2 = await request(baseUrl, '/api/chat/availability/selections', {
      method: 'POST',
      token: tokenPatient2,
      body: { searchId: search.searchId, optionId }
    });
    assert.equal(sel2.status, 200);
    const holdToken2 = sel2.body?.data?.holdToken;

    const conflictHold = await request(baseUrl, '/api/chat/availability/holds', {
      method: 'POST',
      token: tokenPatient2,
      body: {
        holdToken: holdToken2,
        patientPhone: '0987654321',
        symptomsNote: 'Kiểm thử trùng ca chatbot'
      }
    });
    assert.equal(conflictHold.status, 409, `Trùng ca phải trả về 409, nhận được ${conflictHold.status}`);

    // 5. Xác nhận slot đang giữ không còn hiển thị là trống và gợi ý ca thay thế hoạt động
    const afterHoldSlots = await execute('find_available_doctors', {
      doctorId: chosen.doctorId,
      date: chosen.date
    });
    const stillVisible = (afterHoldSlots.options || []).some((opt) => opt.timeSlot === chosen.timeSlot);
    assert(!stillVisible, 'Ca đang giữ chỗ không được phép hiển thị là còn trống.');

    const saved = await Appointment.findById(appointmentId).lean();
    assert.equal(saved?.status, 'holding', 'Trạng thái lịch hẹn trong DB phải là holding.');

    const altRes = await request(baseUrl, '/api/chat/availability/alternatives', {
      method: 'POST',
      token: tokenPatient2,
      body: { searchId: search.searchId, optionId }
    });
    assert.equal(altRes.status, 200, `Alternatives failed: ${JSON.stringify(altRes.body)}`);
    const altOptions = altRes.body?.data?.options || [];
    const hasTakenSlotInAlt = altOptions.some(
      (opt) => opt.date === chosen.date && opt.timeSlot === chosen.timeSlot
    );
    assert(!hasTakenSlotInAlt, 'Danh sách gợi ý thay thế không được chứa ca vừa bị giữ.');

    console.log(
      `CHAT_FLOW_PASS doctorCount=${foundDoctors.doctors.length} chosen=${chosen.date}_${chosen.timeSlot} alternatives=${altOptions.length}`
    );
  } finally {
    if (appointmentId) {
      await Appointment.deleteOne({ _id: appointmentId });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

run().catch((error) => {
  console.error(`CHAT_FLOW_FAIL ${error.message}`);
  process.exitCode = 1;
});
