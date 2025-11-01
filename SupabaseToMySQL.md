# 🔄 Hướng Dẫn Chuyển Từ Supabase Sang MySQL

## ⚠️ Quan Trọng

Chuyển sang MySQL có những **thay đổi lớn**:

### Mất đi từ Supabase:

- ❌ Supabase Auth (tự động quản lý users)
- ❌ Row Level Security (RLS) policies
- ❌ Realtime subscriptions
- ❌ Storage API
- ❌ Edge Functions

### Phải tự implement:

- ✅ JWT authentication thủ công
- ✅ API middleware cho security
- ✅ Password hashing (bcrypt)
- ✅ Session management
- ✅ Backend API (Express/Node.js)

---

## 📋 Kiến Trúc Mới

```
┌─────────────┐
│   React     │  Frontend (giữ nguyên)
│  Frontend   │
└──────┬──────┘
       │ HTTP/REST API
       ▼
┌─────────────┐
│  Express    │  Backend API (MỚI - cần tạo)
│  Node.js    │  - Authentication
│   Server    │  - Business logic
└──────┬──────┘  - Security checks
       │
       ▼
┌─────────────┐
│    MySQL    │  Database
│  Database   │
└─────────────┘
```

**Supabase**: Frontend → Supabase (Auth + DB + RLS) ✅
**MySQL**: Frontend → Backend API → MySQL ✅

---

## 🗄️ Bước 1: Tạo MySQL Database

### 1.1 Cài MySQL

**Windows:**

- Download: https://dev.mysql.com/downloads/installer/
- Hoặc XAMPP: https://www.apachefriends.org/

**Mac:**

```bash
brew install mysql
brew services start mysql
```

**Linux:**

```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
```

### 1.2 Tạo Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE giao_do_an CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'ng_dung_app'@'localhost' IDENTIFIED BY 'mat_khau_bao_mat_cua_ban';
GRANT ALL PRIVILEGES ON giao_do_an.* TO 'ng_dung_app'@'localhost';
FLUSH PRIVILEGES;
```

### 1.3 Run MySQL Schema

File: `mysql/schema.sql` (sẽ tạo ở bước sau)

```bash
mysql -u ng_dung_app -p giao_do_an < mysql/schema.sql
```

---

## 🔧 Bước 2: Tạo Backend API (Express)

Vì MySQL không có Auth và RLS, cần tạo backend API.

### 2.1 Cài Dependencies

```bash
# Trong folder riêng (backend/)
mkdir backend
cd backend
npm init -y

# Dependencies
npm install express mysql2 bcrypt jsonwebtoken cors dotenv
npm install -D nodemon @types/node @types/express typescript
```

### 2.2 Cấu Trúc Backend

```
backend/
├── src/
│   ├── config/
│   │   └── database.js       # MySQL connection
│   ├── middleware/
│   │   └── auth.js           # JWT verification
│   ├── routes/
│   │   ├── auth.js           # Login/Register
│   │   ├── dishes.js         # Dishes CRUD
│   │   ├── cart.js           # Cart operations
│   │   └── orders.js         # Orders operations
│   ├── controllers/          # Business logic
│   └── server.js             # Entry point
├── .env
└── package.json
```

### 2.3 Environment Variables (.env)

```env
# Backend .env
PORT=3001
DB_HOST=localhost
DB_USER=ng_dung_app
DB_PASSWORD=mat_khau_bao_mat_cua_ban
DB_NAME=giao_do_an
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
```

---

## 📦 Bước 3: Các File Cần Tạo

### MySQL Schema (mysql/schema.sql)

Tương tự PostgreSQL nhưng có syntax khác:

- `uuid` → `VARCHAR(36)` + UUID()
- `timestamptz` → `DATETIME` + timezone handling
- `gen_random_uuid()` → `UUID()`
- `text` → `VARCHAR(255)` hoặc `TEXT`

### Backend API Files

Cần tạo:

1. `backend/src/config/database.js` - MySQL connection pool
2. `backend/src/middleware/auth.js` - JWT verify
3. `backend/src/routes/*.js` - REST API endpoints
4. `backend/src/controllers/*.js` - Business logic

### Frontend Updates

Cần update:

1. Xóa `src/lib/supabase.ts`
2. Tạo `src/lib/api.ts` - HTTP client (axios/fetch)
3. Update contexts (AuthContext, CartContext)
4. Update pages để call API thay vì Supabase

---

## 🔐 Bước 4: Authentication Flow

### Supabase (Cũ):

```typescript
// Frontend trực tiếp
const { user } = await supabase.auth.signUp({ email, password });
```

### MySQL (Mới):

```typescript
// Frontend → Backend API
const response = await fetch("/api/auth/register", {
  method: "POST",
  body: JSON.stringify({ email, password }),
});
const { token, user } = await response.json();
localStorage.setItem("token", token);
```

### Backend API (Express):

```javascript
// POST /api/auth/register
const hashedPassword = await bcrypt.hash(password, 10);
// Save to MySQL
const token = jwt.sign({ userId }, JWT_SECRET);
res.json({ token, user });
```

---

## 🛡️ Bước 5: Security (Thay RLS)

### Supabase RLS (Cũ):

```sql
-- Database tự động check
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);
```

### MySQL + Express Middleware (Mới):

```javascript
// Backend middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  req.userId = decoded.userId;
  next();
}

// Route
app.get("/api/orders", authMiddleware, async (req, res) => {
  // Chỉ lấy orders của user hiện tại
  const orders = await db.query("SELECT * FROM orders WHERE user_id = ?", [
    req.userId,
  ]);
  res.json(orders);
});
```

---

## 📝 Bước 6: Chuyển Đổi Queries

### Supabase (Cũ):

```typescript
const { data } = await supabase
  .from("dishes")
  .select("*")
  .eq("is_available", true);
```

### MySQL (Mới):

```typescript
// Frontend
const response = await fetch("/api/dishes?available=true");
const data = await response.json();

// Backend
app.get("/api/dishes", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM dishes WHERE is_available = ?", [
    true,
  ]);
  res.json(rows);
});
```

---

## 🚀 Bước 7: Deployment

### Development:

```bash
# Terminal 1: Backend
cd backend
npm run dev  # Port 3001

# Terminal 2: Frontend
cd project
npm run dev  # Port 5173
```

### Production:

- **Backend**: Deploy lên VPS, Heroku, Railway, etc.
- **Frontend**: Vercel/Netlify
- **MySQL**: MySQL hosting hoặc self-hosted

---

## ⚡ So Sánh Nhanh

| Tính năng          | Supabase              | MySQL               |
| ------------------ | --------------------- | ------------------- |
| Setup              | Cực dễ (5 phút)       | Phức tạp (2-3 giờ)  |
| Authentication     | Tích hợp sẵn          | Phải tự code        |
| Row Level Security | Database level        | Application level   |
| Realtime           | Có sẵn                | Phải dùng WebSocket |
| Cost               | Free tier → $25/tháng | VPS $5-20/tháng     |
| Scalability        | Auto-scale            | Phải tự quản lý     |
| Maintenance        | Không cần             | Phải tự maintain    |

---

## 💡 Khuyến Nghị

### Nên dùng MySQL khi:

- ✅ Đã có infrastructure MySQL sẵn
- ✅ Cần control hoàn toàn database
- ✅ On-premise deployment
- ✅ Đã có team DevOps

### Nên giữ Supabase khi:

- ✅ Startup/MVP nhanh
- ✅ Không có team backend lớn
- ✅ Cần tính năng realtime
- ✅ Muốn tập trung vào product

---

## 📋 Checklist Chuyển Đổi

- [ ] Cài MySQL server
- [ ] Tạo database và user
- [ ] Run MySQL schema
- [ ] Setup backend API (Express)
- [ ] Implement authentication
- [ ] Implement API routes
- [ ] Update frontend code
- [ ] Test authentication
- [ ] Test all CRUD operations
- [ ] Test security (authorization)
- [ ] Deploy backend
- [ ] Deploy frontend
- [ ] Update environment variables

---

## 🆘 Lưu Ý Quan Trọng

### 1. Password Security

```javascript
// ✅ Đúng: Hash password
const hashed = await bcrypt.hash(password, 10);

// ❌ Sai: Lưu plain text
db.query("INSERT INTO users VALUES (?, ?)", [email, password]);
```

### 2. SQL Injection

```javascript
// ✅ Đúng: Prepared statements
db.query("SELECT * FROM users WHERE email = ?", [email]);

// ❌ Sai: String concatenation
db.query(`SELECT * FROM users WHERE email = '${email}'`);
```

### 3. JWT Security

```javascript
// ✅ Đúng: Strong secret
JWT_SECRET = a3f7d9e2c4b8a1f6e5d8c2b7a4f9e3d6c8b1a7f4e2d9c5b8;

// ❌ Sai: Weak secret
JWT_SECRET = secret123;
```

### 4. CORS Configuration

```javascript
// Backend: Chỉ allow frontend domain
app.use(
  cors({
    origin: "http://localhost:5173", // Development
    // origin: 'https://yourdomain.com', // Production
    credentials: true,
  })
);
```

---

## 🎯 Kết Luận

Chuyển sang MySQL là **khả thi** nhưng **phức tạp hơn nhiều** so với Supabase.

**Workload:**

- MySQL schema: ~1 giờ
- Backend API: ~8-12 giờ
- Frontend updates: ~4-6 giờ
- Testing: ~2-4 giờ
- **Tổng: 15-23 giờ**

Bạn có chắc muốn chuyển? Nếu có, tôi sẽ giúp bạn tạo tất cả files cần thiết!
