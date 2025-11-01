# Hướng dẫn chuyển đổi từ Supabase sang MySQL

## Tổng quan

Project đã được chuyển đổi từ Supabase sang MySQL local với backend Node.js. Tất cả các tính năng đã được giữ nguyên.

## Các bước thực hiện

### 1. Cài đặt MySQL và phpMyAdmin

- Cài đặt XAMPP hoặc WAMP (đã có sẵn phpMyAdmin)
- Khởi động Apache và MySQL
- Truy cập phpMyAdmin tại `http://localhost/phpmyadmin`

### 2. Tạo Database

1. Mở phpMyAdmin
2. Tạo database mới tên `food_delivery`
3. Import file `mysql_schema.sql` để tạo bảng và dữ liệu mẫu

### 3. Cấu hình Backend

1. Copy file `backend/env.example` thành `.env`:

```bash
cd backend
cp env.example .env
```

2. Cập nhật file `.env` với thông tin database của bạn:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=food_delivery
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
BCRYPT_ROUNDS=12
```

3. Cài đặt dependencies và chạy backend:

```bash
cd backend
npm install
npm run dev
```

### 4. Cấu hình Frontend

1. Copy file `env.example` thành `.env`:

```bash
cp env.example .env
```

2. Cập nhật file `.env`:

```env
VITE_API_URL=http://localhost:3001/api
```

3. Cài đặt dependencies và chạy frontend:

```bash
npm install
npm run dev
```

## Các thay đổi chính

### Backend (Node.js + MySQL)

- **Authentication**: JWT thay vì Supabase Auth
- **Database**: MySQL thay vì PostgreSQL
- **API**: REST API thay vì Supabase client
- **Security**: Middleware xác thực tùy chỉnh

### Frontend

- **API Client**: Thay thế Supabase client bằng custom API client
- **Context**: Cập nhật AuthContext và CartContext
- **Types**: Cập nhật TypeScript interfaces

## Cấu trúc API

### Authentication

- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại
- `POST /api/auth/logout` - Đăng xuất

### Dishes

- `GET /api/dishes` - Lấy danh sách món ăn
- `GET /api/dishes/:id` - Lấy món ăn theo ID
- `POST /api/dishes` - Tạo món ăn (admin)
- `PUT /api/dishes/:id` - Cập nhật món ăn (admin)
- `DELETE /api/dishes/:id` - Xóa món ăn (admin)

### Categories

- `GET /api/categories` - Lấy danh sách danh mục
- `GET /api/categories/:id` - Lấy danh mục theo ID
- `POST /api/categories` - Tạo danh mục (admin)
- `PUT /api/categories/:id` - Cập nhật danh mục (admin)
- `DELETE /api/categories/:id` - Xóa danh mục (admin)

### Cart

- `GET /api/cart` - Lấy giỏ hàng
- `POST /api/cart/add` - Thêm vào giỏ hàng
- `PUT /api/cart/update` - Cập nhật giỏ hàng
- `DELETE /api/cart/remove` - Xóa khỏi giỏ hàng
- `DELETE /api/cart/clear` - Xóa toàn bộ giỏ hàng

### Orders

- `GET /api/orders` - Lấy tất cả đơn hàng (admin)
- `GET /api/orders/my-orders` - Lấy đơn hàng của user
- `GET /api/orders/:id` - Lấy đơn hàng theo ID
- `POST /api/orders` - Tạo đơn hàng
- `PUT /api/orders/:id/status` - Cập nhật trạng thái đơn hàng (admin)

### Profiles

- `GET /api/profiles/me` - Lấy profile hiện tại
- `PUT /api/profiles/me` - Cập nhật profile
- `PUT /api/profiles/change-password` - Đổi mật khẩu

## Tài khoản mặc định

Sau khi import database, bạn có thể đăng nhập với tài khoản admin:

- **Email**: admin@fooddelivery.com
- **Password**: admin123

## Lưu ý quan trọng

1. **Bảo mật**: Thay đổi JWT_SECRET trong production
2. **Database**: Backup database thường xuyên
3. **Environment**: Không commit file .env
4. **CORS**: Cấu hình CORS cho production domain

## Troubleshooting

### Lỗi kết nối database

- Kiểm tra MySQL đã chạy chưa
- Kiểm tra thông tin kết nối trong .env
- Kiểm tra database `food_delivery` đã tạo chưa

### Lỗi CORS

- Kiểm tra FRONTEND_URL trong backend .env
- Kiểm tra VITE_API_URL trong frontend .env

### Lỗi JWT

- Kiểm tra JWT_SECRET đã được set
- Kiểm tra token có hợp lệ không

## Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:

1. Console logs của backend và frontend
2. Network tab trong DevTools
3. Database connection trong phpMyAdmin
