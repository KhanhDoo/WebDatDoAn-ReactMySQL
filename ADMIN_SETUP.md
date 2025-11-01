# 👨‍💼 Hướng Dẫn Tạo Tài Khoản Admin

## Cách 1: Qua Supabase Dashboard (Khuyến nghị)

### Bước 1: Đăng ký tài khoản trên website

Truy cập website và đăng ký tài khoản mới với email của bạn.

### Bước 2: Truy cập Supabase SQL Editor

Đăng nhập vào Supabase Dashboard:
- URL: https://supabase.com/dashboard/project/dysdmlupdaxvkezspnrq
- Hoặc: https://app.supabase.com/

Chọn project → SQL Editor

### Bước 3: Chạy SQL Query

Copy và chạy query sau (thay `your-email@example.com` bằng email bạn đã đăng ký):

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

### Bước 4: Đăng nhập lại

- Đăng xuất khỏi website
- Đăng nhập lại với cùng tài khoản
- Bạn sẽ thấy menu "Quản lý" trên navbar

## Cách 2: Trực tiếp qua Database

Nếu bạn có quyền truy cập trực tiếp database:

```sql
-- Xem tất cả users
SELECT id, email, full_name, role FROM profiles;

-- Cấp quyền admin cho user cụ thể
UPDATE profiles
SET role = 'admin'
WHERE id = 'user-uuid-here';

-- Hoặc dùng email
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

## Kiểm tra quyền admin

Sau khi cấp quyền admin, bạn có thể:

1. Thấy nút "Quản lý" trên navbar
2. Truy cập trang Admin Dashboard
3. Quản lý món ăn (CRUD)
4. Quản lý đơn hàng
5. Cập nhật trạng thái đơn hàng

## Tài khoản Test Admin (Nếu có)

Nếu database đã có sẵn tài khoản admin test:

```
Email: admin@example.com
Password: admin123456
```

*(Chú ý: Chỉ dùng cho môi trường development)*

## Permissions Admin

Admin có các quyền sau:

### Quản lý món ăn:
- ✅ Xem tất cả món ăn (kể cả hết hàng)
- ✅ Thêm món mới
- ✅ Chỉnh sửa món
- ✅ Xóa món
- ✅ Toggle trạng thái available/unavailable

### Quản lý đơn hàng:
- ✅ Xem tất cả đơn hàng của khách
- ✅ Xem thông tin khách hàng
- ✅ Cập nhật trạng thái đơn:
  - Chờ xác nhận → Đã xác nhận
  - Đã xác nhận → Đang chuẩn bị
  - Đang chuẩn bị → Đang giao hàng
  - Đang giao hàng → Hoàn thành
  - Hoặc → Đã hủy

### Xem dữ liệu:
- ✅ Thống kê số lượng món ăn
- ✅ Thống kê số lượng đơn hàng
- ✅ Dữ liệu khách hàng

## Security Notes

⚠️ **Quan trọng**:

1. Không public tài khoản admin
2. Không hard-code thông tin admin trong code
3. Admin credentials phải được bảo mật
4. Thay đổi password admin thường xuyên (cho production)
5. Chỉ cấp quyền admin cho người tin tưởng

## Tạo nhiều Admin

Có thể tạo nhiều tài khoản admin:

```sql
-- Cấp quyền admin cho nhiều users
UPDATE profiles
SET role = 'admin'
WHERE email IN (
  'admin1@example.com',
  'admin2@example.com',
  'admin3@example.com'
);
```

## Revoke quyền Admin

Để thu hồi quyền admin:

```sql
UPDATE profiles
SET role = 'customer'
WHERE email = 'user-email@example.com';
```

## Troubleshooting

### Không thấy menu "Quản lý"

1. Kiểm tra đã chạy SQL query chưa
2. Đăng xuất và đăng nhập lại
3. Clear browser cache
4. Kiểm tra trong database:
   ```sql
   SELECT email, role FROM profiles WHERE email = 'your-email@example.com';
   ```

### Query báo lỗi "0 rows affected"

- Email không tồn tại trong database
- Kiểm tra lại email đã đăng ký chưa
- Kiểm tra chính tả email

### Vẫn không có quyền admin sau khi update

1. Hard refresh browser (Ctrl + Shift + R)
2. Xóa cookies/storage
3. Đăng xuất và đăng nhập lại
4. Kiểm tra console log có lỗi không

---

Sau khi có quyền admin, bạn có thể quản lý toàn bộ hệ thống!
