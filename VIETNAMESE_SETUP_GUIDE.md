# Hướng dẫn sử dụng Food Delivery Platform (Tiếng Việt)

## Tổng quan

Project đã được chuyển đổi hoàn toàn sang tiếng Việt với:

- Database schema sử dụng tên bảng và cột tiếng Việt
- Thay thế ENUM bằng constants và validation logic
- Backend và Frontend đều sử dụng tiếng Việt 100%

## Cấu trúc Database (Tiếng Việt)

### Bảng `nguoi_dung` (thay thế `profiles`)

- `ma_nguoi_dung` - Mã người dùng (Primary Key)
- `email` - Email
- `ho_ten` - Họ tên
- `so_dien_thoai` - Số điện thoại
- `dia_chi` - Địa chỉ
- `vai_tro` - Vai trò ('khach_hang' hoặc 'quan_tri')
- `mat_khau_bam` - Mật khẩu đã băm
- `thoi_gian_tao` - Thời gian tạo
- `thoi_gian_cap_nhat` - Thời gian cập nhật

### Bảng `danh_muc` (thay thế `categories`)

- `ma_danh_muc` - Mã danh mục (Primary Key)
- `ten_danh_muc` - Tên danh mục
- `mo_ta` - Mô tả
- `url_hinh_anh` - URL hình ảnh
- `thu_tu_hien_thi` - Thứ tự hiển thị
- `dang_hoat_dong` - Đang hoạt động (boolean)
- `thoi_gian_tao` - Thời gian tạo

### Bảng `mon_an` (thay thế `dishes`)

- `ma_mon_an` - Mã món ăn (Primary Key)
- `ma_danh_muc` - Mã danh mục (Foreign Key)
- `ten_mon_an` - Tên món ăn
- `mo_ta` - Mô tả
- `gia_tien` - Giá tiền
- `url_hinh_anh` - URL hình ảnh
- `con_hang` - Còn hàng (boolean)
- `thoi_gian_chuan_bi` - Thời gian chuẩn bị (phút)
- `mon_dac_biet` - Món đặc biệt (boolean)
- `thoi_gian_tao` - Thời gian tạo
- `thoi_gian_cap_nhat` - Thời gian cập nhật

### Bảng `don_hang` (thay thế `orders`)

- `ma_don_hang` - Mã đơn hàng (Primary Key)
- `ma_nguoi_dung` - Mã người dùng (Foreign Key)
- `trang_thai` - Trạng thái (thay thế ENUM)
- `tong_tien` - Tổng tiền
- `dia_chi_giao_hang` - Địa chỉ giao hàng
- `so_dien_thoai_giao_hang` - Số điện thoại giao hàng
- `ghi_chu` - Ghi chú
- `thoi_gian_tao` - Thời gian tạo
- `thoi_gian_cap_nhat` - Thời gian cập nhật

### Bảng `chi_tiet_don_hang` (thay thế `order_items`)

- `ma_chi_tiet` - Mã chi tiết (Primary Key)
- `ma_don_hang` - Mã đơn hàng (Foreign Key)
- `ma_mon_an` - Mã món ăn (Foreign Key)
- `so_luong` - Số lượng
- `don_gia` - Đơn giá
- `thanh_tien` - Thành tiền
- `ghi_chu` - Ghi chú

### Bảng `gio_hang` (thay thế `cart_items`)

- `ma_gio_hang` - Mã giỏ hàng (Primary Key)
- `ma_nguoi_dung` - Mã người dùng (Foreign Key)
- `ma_mon_an` - Mã món ăn (Foreign Key)
- `so_luong` - Số lượng
- `thoi_gian_tao` - Thời gian tạo
- `thoi_gian_cap_nhat` - Thời gian cập nhật

## Constants và Validation

### Vai trò người dùng

```javascript
const VAI_TRO = {
  KHACH_HANG: "khach_hang",
  QUAN_TRI: "quan_tri",
};
```

### Trạng thái đơn hàng

```javascript
const TRANG_THAI_DON_HANG = {
  CHO_XAC_NHAN: "cho_xac_nhan",
  DA_XAC_NHAN: "da_xac_nhan",
  DANG_CHUAN_BI: "dang_chuan_bi",
  DANG_GIAO_HANG: "dang_giao_hang",
  HOAN_THANH: "hoan_thanh",
  DA_HUY: "da_huy",
};
```

### Validation Functions

- `isValidRole(role)` - Kiểm tra vai trò hợp lệ
- `isValidOrderStatus(status)` - Kiểm tra trạng thái đơn hàng hợp lệ
- `getRoleDisplayName(role)` - Lấy tên hiển thị vai trò
- `getOrderStatusDisplayName(status)` - Lấy tên hiển thị trạng thái

## Cài đặt và Chạy

### 1. Cài đặt Database

```bash
# Import schema tiếng Việt
mysql -u root -p < mysql_schema_vietnamese.sql
```

### 2. Cấu hình Backend

```bash
cd backend
cp env.example .env
# Chỉnh sửa .env với thông tin database
npm install
npm run dev
```

### 3. Cấu hình Frontend

```bash
cp env.example .env
# Chỉnh sửa .env với API URL
npm install
npm run dev
```

## API Endpoints (Cập nhật)

### Authentication

- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Dishes (Món ăn)

- `GET /api/dishes` - Lấy danh sách món ăn
- `GET /api/dishes/:id` - Lấy món ăn theo ID
- `POST /api/dishes` - Tạo món ăn (admin)
- `PUT /api/dishes/:id` - Cập nhật món ăn (admin)
- `DELETE /api/dishes/:id` - Xóa món ăn (admin)

### Categories (Danh mục)

- `GET /api/categories` - Lấy danh sách danh mục
- `GET /api/categories/:id` - Lấy danh mục theo ID
- `POST /api/categories` - Tạo danh mục (admin)
- `PUT /api/categories/:id` - Cập nhật danh mục (admin)
- `DELETE /api/categories/:id` - Xóa danh mục (admin)

### Orders (Đơn hàng)

- `GET /api/orders` - Lấy tất cả đơn hàng (admin)
- `GET /api/orders/my-orders` - Lấy đơn hàng của user
- `GET /api/orders/:id` - Lấy đơn hàng theo ID
- `POST /api/orders` - Tạo đơn hàng
- `PUT /api/orders/:id/status` - Cập nhật trạng thái đơn hàng (admin)

### Cart (Giỏ hàng)

- `GET /api/cart` - Lấy giỏ hàng
- `POST /api/cart/add` - Thêm vào giỏ hàng
- `PUT /api/cart/update` - Cập nhật giỏ hàng
- `DELETE /api/cart/remove` - Xóa khỏi giỏ hàng
- `DELETE /api/cart/clear` - Xóa toàn bộ giỏ hàng

### Profiles (Người dùng)

- `GET /api/profiles/me` - Lấy profile hiện tại
- `PUT /api/profiles/me` - Cập nhật profile
- `PUT /api/profiles/change-password` - Đổi mật khẩu

## Tài khoản mặc định

- **Admin**: admin@fooddelivery.com / admin123
- **Vai trò**: quan_tri

## Lợi ích của việc chuyển đổi

### 1. Dễ hiểu và bảo trì

- Tên bảng và cột bằng tiếng Việt dễ hiểu hơn
- Code dễ đọc và bảo trì hơn
- Phù hợp với team phát triển Việt Nam

### 2. Linh hoạt hơn

- Không phụ thuộc vào ENUM của database
- Dễ dàng thêm/sửa/xóa các giá trị
- Validation logic có thể tùy chỉnh

### 3. Tương thích tốt

- Hoạt động với mọi loại database
- Dễ migrate sang database khác
- Không bị giới hạn bởi ENUM constraints

## Troubleshooting

### Lỗi kết nối database

- Kiểm tra MySQL đã chạy chưa
- Kiểm tra thông tin kết nối trong .env
- Kiểm tra database `food_delivery` đã tạo chưa

### Lỗi validation

- Kiểm tra constants trong `backend/src/constants/index.js`
- Kiểm tra validation functions
- Kiểm tra giá trị được truyền vào

### Lỗi frontend

- Kiểm tra API client trong `src/lib/api.ts`
- Kiểm tra constants trong `src/lib/constants.ts`
- Kiểm tra console logs

## Migration từ English sang Vietnamese

Nếu bạn có database cũ bằng tiếng Anh, có thể chạy script migration:

```sql
-- Rename tables
RENAME TABLE profiles TO nguoi_dung;
RENAME TABLE categories TO danh_muc;
RENAME TABLE dishes TO mon_an;
RENAME TABLE orders TO don_hang;
RENAME TABLE order_items TO chi_tiet_don_hang;
RENAME TABLE cart_items TO gio_hang;

-- Rename columns (example for nguoi_dung)
ALTER TABLE nguoi_dung CHANGE id ma_nguoi_dung VARCHAR(36);
ALTER TABLE nguoi_dung CHANGE full_name ho_ten VARCHAR(255);
-- ... và các cột khác
```

## Kết luận

Project đã được chuyển đổi hoàn toàn sang tiếng Việt với:

- ✅ Database schema tiếng Việt
- ✅ Thay thế ENUM bằng constants
- ✅ Backend API tiếng Việt
- ✅ Frontend interface tiếng Việt
- ✅ Validation logic linh hoạt
- ✅ Dễ bảo trì và mở rộng

Tất cả tính năng vẫn hoạt động như cũ, chỉ khác về ngôn ngữ và cấu trúc dữ liệu.
