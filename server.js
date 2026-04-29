const express = require('express');
const forge = require('node-forge');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// CẤU HÌNH CỐ Ý TẠO LỖ HỔNG ĐỂ BÊN TẤN CÔNG PHÁ MÃ
// Thay vì 2048 bit tiêu chuẩn, ta dùng 512 bit để bên tấn công có thể Factorization
const RSA_BITS = 512;

let PUBLIC_KEY_PEM = '';
let PRIVATE_KEY_OBJ = null;

// Hàm tạo cặp khóa
function generateKeys() {
  console.log(`[RSA] Đang tạo cặp khóa RSA-${RSA_BITS} (Cấu hình yếu để demo tấn công)...`);

  // Tạo cặp khóa với số bit thấp
  const keyPair = forge.pki.rsa.generateKeyPair({ bits: RSA_BITS, e: 0x10001 });

  PUBLIC_KEY_PEM = forge.pki.publicKeyToPem(keyPair.publicKey);
  PRIVATE_KEY_OBJ = keyPair.privateKey; // Giữ object để giải mã cho nhanh

  console.log('[RSA] Tạo khóa thành công!');
  console.log('--- PUBLIC KEY PEM ---');
  console.log(PUBLIC_KEY_PEM);
  console.log('-----------------------');
}

// Gọi hàm tạo khóa khi start server
generateKeys();

// 1. API Trả khóa công khai cho người dùng (Phe tấn công sẽ lấy n từ đây)
app.get('/api/public-key', (req, res) => {
  res.json({ publicKey: PUBLIC_KEY_PEM });
});

// 2. API Xác thực bản mã (Phe phòng thủ dùng Private Key để giải mã)
app.post('/api/verify', (req, res) => {
  const { username, ciphertext } = req.body;

  if (!username || !ciphertext) {
    return res.status(400).json({ success: false, message: "Thiếu thông tin!" });
  }

  try {
    // Giải mã bản mã Base64 nhận được
    const encryptedBytes = forge.util.decode64(ciphertext);
    const decryptedPin = PRIVATE_KEY_OBJ.decrypt(encryptedBytes, 'RSAES-PKCS1-V1_5');

    console.log(`[Server] Giải mã thành công cho user ${username}: PIN = ${decryptedPin}`);

    // Đọc Database giả lập
    const userData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'users.json')));
    const user = userData.find(u => u.username === username);

    if (user && user.pin === decryptedPin) {
      res.json({
        success: true, user: {
          fullname: user.fullname,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    } else {
      res.json({ success: false, message: "Sai mã PIN hoặc Username!" });
    }
  } catch (err) {
    console.error("[Lỗi] Không thể giải mã:", err.message);
    res.status(400).json({ success: false, message: "Bản mã không hợp lệ hoặc không thể giải mã!" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`[Server] Phe Phòng Thủ đang chạy tại http://localhost:${PORT}`);
});