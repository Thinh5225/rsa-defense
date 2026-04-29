# RSA Defense — Hướng dẫn chạy

## Cấu trúc project
```
rsa-defense/
├── server.js          ← Backend Node.js (Express)
├── package.json
├── data/
│   └── users.json     ← Database người dùng
└── public/
    ├── index.html     ← Trang 1: Lấy Public Key & Mã hóa PIN
    └── verify.html    ← Trang 2: Paste ciphertext & Xác thực
```

## Tài khoản demo
| Username | PIN  | Role  |
|----------|------|-------|
| alice    | 1234 | user  |
| bob      | 5678 | user  |
| admin    | 0000 | admin |

## Cách chạy

### Bước 1: Cài Node.js
Tải tại https://nodejs.org (chọn LTS)

### Bước 2: Cài thư viện
```bash
cd rsa-defense
npm install
```

### Bước 3: Chạy server
```bash
node server.js
```

### Bước 4: Mở trình duyệt
Truy cập: http://localhost:3000

---

## Quy trình demo

1. Mở **Trang 1** → nhấn "Lấy Public Key" → server trả về Public Key
2. Nhập PIN → nhấn "Mã hóa PIN" → ciphertext xuất hiện
3. Copy ciphertext → sang **Trang 2**
4. Nhập username + paste ciphertext → nhấn "Gửi lên Server xác thực"
5. Server dùng Private Key giải mã → đối chiếu DB → hiển thị kết quả

## API Endpoints
- `GET  /api/public-key`  → trả Public Key (PEM)
- `POST /api/verify`      → xác thực bản mã
  - Body: `{ "username": "alice", "ciphertext": "base64..." }`
