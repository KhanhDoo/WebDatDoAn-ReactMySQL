# 🍜 Food Delivery Platform

Website đặt món ăn trực tuyến với đầy đủ tính năng quản lý cho khách hàng và admin.

## ✨ Tính năng

### Khách hàng:

- ✅ Xem menu món ăn với hình ảnh đẹp mắt
- ✅ Tìm kiếm và lọc món ăn theo danh mục
- ✅ Thêm món vào giỏ hàng
- ✅ Đặt hàng với thông tin giao hàng
- ✅ Xem lịch sử đơn hàng
- ✅ Đăng ký/đăng nhập tài khoản

### Admin:

- ✅ Quản lý món ăn (Thêm/Sửa/Xóa)
- ✅ Quản lý danh mục món ăn
- ✅ Quản lý đơn hàng
- ✅ Cập nhật trạng thái đơn hàng
- ✅ Xem thông tin khách hàng

## 🛠 Công nghệ sử dụng

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + MySQL
- **Styling**: Tailwind CSS
- **Authentication**: JWT (JSON Web Tokens)
- **Database**: MySQL với phpMyAdmin
- **Icons**: Lucide React

## 🚀 Khởi chạy nhanh

### Cách 1: Sử dụng Script (Khuyến nghị)

**Windows:**

```bash
# Double-click file start-dev.bat hoặc chạy:
start-dev.bat
```

**Linux/Mac:**

```bash
./start-dev.sh
```

### Cách 2: Cài đặt thủ công

1. **Cài đặt Database**

   - Cài đặt XAMPP hoặc WAMP
   - Khởi động Apache và MySQL
   - Mở phpMyAdmin tại `http://localhost/phpmyadmin`
   - Tạo database `food_delivery`
   - Import file `mysql_schema.sql`

2. **Cài đặt Backend**

   ```bash
   cd backend
   cp env.example .env
   # Chỉnh sửa .env với thông tin database
   npm install
   npm run dev
   ```

3. **Cài đặt Frontend**

   ```bash
   cp env.example .env
   # Chỉnh sửa .env với API URL
   npm install
   npm run dev
   ```

4. **Truy cập ứng dụng**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001/api
   - phpMyAdmin: http://localhost/phpmyadmin

## 👤 Tài khoản mặc định

- **Admin**: admin@fooddelivery.com / admin123
- **Tạo tài khoản mới** thông qua form đăng ký

## 📁 Cấu trúc thư mục

```
├── backend/            # Node.js API server
│   ├── src/
│   │   ├── routes/     # API endpoints
│   │   ├── middleware/ # Auth middleware
│   │   └── config/     # Database config
│   └── package.json
├── src/               # React frontend
│   ├── components/    # Reusable UI components
│   ├── contexts/      # React Context providers
│   ├── lib/          # API client và utilities
│   └── pages/        # Page components
├── mysql_schema.sql   # Database schema
├── MIGRATION_GUIDE.md # Hướng dẫn chuyển đổi
└── start-dev.bat      # Script khởi chạy Windows
```

## 🗄 Database Schema

**profiles** - Thông tin người dùng

- id, email, full_name, phone, address, role (customer/admin)

**categories** - Danh mục món ăn

- id, name, description, image_url, display_order

**dishes** - Món ăn

- id, category_id, name, description, price, image_url, is_available, preparation_time, is_featured

**orders** - Đơn hàng

- id, user_id, status, total_amount, delivery_address, delivery_phone, notes

**order_items** - Chi tiết đơn hàng

- id, order_id, dish_id, quantity, unit_price, subtotal

**cart_items** - Giỏ hàng

- id, user_id, dish_id, quantity

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Dishes & Categories

- `GET /api/dishes` - Danh sách món ăn
- `GET /api/categories` - Danh mục món ăn
- `POST /api/dishes` - Tạo món ăn (admin)
- `PUT /api/dishes/:id` - Cập nhật món ăn (admin)

### Cart & Orders

- `GET /api/cart` - Lấy giỏ hàng
- `POST /api/cart/add` - Thêm vào giỏ hàng
- `POST /api/orders` - Tạo đơn hàng
- `GET /api/orders/my-orders` - Đơn hàng của user

## ⚙️ Environment Variables

### Backend (.env)

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=food_delivery
JWT_SECRET=your-secret-key
PORT=3001
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## 🔐 Bảo mật

- ✅ JWT Authentication
- ✅ Password hashing với bcrypt
- ✅ Middleware xác thực tùy chỉnh
- ✅ CORS configuration
- ✅ Input validation

## 📱 Responsive Design

Website hoạt động tốt trên mọi thiết bị:

- 📱 Mobile (320px+)
- 📱 Tablet (768px+)
- 💻 Desktop (1024px+)

## 🚢 Deploy lên Production

### Backend

- Deploy lên VPS với PM2
- Sử dụng MySQL production database
- Cấu hình reverse proxy (Nginx)

### Frontend

- Build static files: `npm run build`
- Deploy lên Vercel, Netlify, hoặc VPS

## ⚙️ Scripts

```bash
npm run dev        # Chạy development server
npm run build      # Build cho production
npm run preview    # Preview production build
npm run lint       # Chạy ESLint
```

## 🐛 Troubleshooting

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

## 📞 Liên hệ & Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:

1. Console logs của backend và frontend
2. Network tab trong DevTools
3. Database connection trong phpMyAdmin

## 📄 License

MIT License - Tự do sử dụng cho mục đích cá nhân và thương mại.

---

**Lưu ý**: Project này đã được chuyển đổi từ Supabase sang MySQL. Xem `MIGRATION_GUIDE.md` để biết thêm chi tiết về quá trình chuyển đổi.
