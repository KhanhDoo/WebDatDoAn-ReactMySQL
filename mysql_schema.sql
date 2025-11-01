-- Food Delivery Platform - MySQL Database Schema (Tiếng Việt)
-- This script creates the complete database schema for the food delivery platform in Vietnamese

-- Create database
CREATE DATABASE IF NOT EXISTS food_delivery CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE food_delivery;

-- Create nguoi_dung table (users/profiles)
CREATE TABLE IF NOT EXISTS nguoi_dung (
  ma_nguoi_dung VARCHAR(36) PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE, -- Reduced to 150 for utf8mb4 compatibility
  ho_ten VARCHAR(150), -- Reduced to 150
  so_dien_thoai VARCHAR(20),
  dia_chi TEXT,
  vai_tro VARCHAR(20) DEFAULT 'khach_hang', -- 'khach_hang' hoặc 'quan_tri'
  mat_khau_bam VARCHAR(255) NOT NULL,
  thoi_gian_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thoi_gian_cap_nhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create danh_muc table (categories)
CREATE TABLE IF NOT EXISTS danh_muc (
  ma_danh_muc VARCHAR(36) PRIMARY KEY,
  ten_danh_muc VARCHAR(150) NOT NULL UNIQUE, -- Reduced to 150
  mo_ta TEXT,
  url_hinh_anh TEXT,
  thu_tu_hien_thi INT DEFAULT 0,
  dang_hoat_dong BOOLEAN DEFAULT TRUE,
  thoi_gian_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create mon_an table (dishes) - WITHOUT foreign key first
CREATE TABLE IF NOT EXISTS mon_an (
  ma_mon_an VARCHAR(36) PRIMARY KEY,
  ma_danh_muc VARCHAR(36),
  ten_mon_an VARCHAR(150) NOT NULL, -- Reduced to 150
  mo_ta TEXT,
  gia_tien DECIMAL(10,2) NOT NULL CHECK (gia_tien >= 0),
  url_hinh_anh TEXT,
  con_hang BOOLEAN DEFAULT TRUE,
  thoi_gian_chuan_bi INT DEFAULT 30, -- phút
  mon_dac_biet BOOLEAN DEFAULT FALSE,
  thoi_gian_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thoi_gian_cap_nhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create don_hang table (orders)
CREATE TABLE IF NOT EXISTS don_hang (
  ma_don_hang VARCHAR(36) PRIMARY KEY,
  ma_nguoi_dung VARCHAR(36) NOT NULL,
  trang_thai VARCHAR(20) DEFAULT 'cho_xac_nhan', -- 'cho_xac_nhan', 'da_xac_nhan', 'dang_chuan_bi', 'dang_giao_hang', 'hoan_thanh', 'da_huy'
  tong_tien DECIMAL(10,2) NOT NULL CHECK (tong_tien >= 0),
  dia_chi_giao_hang TEXT NOT NULL,
  so_dien_thoai_giao_hang VARCHAR(20) NOT NULL,
  ghi_chu TEXT,
  thoi_gian_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thoi_gian_cap_nhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create chi_tiet_don_hang table (order_items)
CREATE TABLE IF NOT EXISTS chi_tiet_don_hang (
  ma_chi_tiet VARCHAR(36) PRIMARY KEY,
  ma_don_hang VARCHAR(36) NOT NULL,
  ma_mon_an VARCHAR(36) NOT NULL,
  so_luong INT NOT NULL CHECK (so_luong > 0),
  don_gia DECIMAL(10,2) NOT NULL CHECK (don_gia >= 0),
  thanh_tien DECIMAL(10,2) NOT NULL CHECK (thanh_tien >= 0),
  ghi_chu TEXT
);

-- Create gio_hang table (cart_items)
CREATE TABLE IF NOT EXISTS gio_hang (
  ma_gio_hang VARCHAR(36) PRIMARY KEY,
  ma_nguoi_dung VARCHAR(36) NOT NULL,
  ma_mon_an VARCHAR(36) NOT NULL,
  so_luong INT NOT NULL CHECK (so_luong > 0),
  thoi_gian_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thoi_gian_cap_nhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_nguoi_dung_mon_an (ma_nguoi_dung, ma_mon_an)
);

-- Add foreign key constraints after all tables are created
ALTER TABLE mon_an ADD CONSTRAINT fk_mon_an_danh_muc 
  FOREIGN KEY (ma_danh_muc) REFERENCES danh_muc(ma_danh_muc) ON DELETE SET NULL;

ALTER TABLE don_hang ADD CONSTRAINT fk_don_hang_nguoi_dung 
  FOREIGN KEY (ma_nguoi_dung) REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE;

ALTER TABLE chi_tiet_don_hang ADD CONSTRAINT fk_chi_tiet_don_hang 
  FOREIGN KEY (ma_don_hang) REFERENCES don_hang(ma_don_hang) ON DELETE CASCADE;

ALTER TABLE chi_tiet_don_hang ADD CONSTRAINT fk_chi_tiet_mon_an 
  FOREIGN KEY (ma_mon_an) REFERENCES mon_an(ma_mon_an) ON DELETE RESTRICT;

ALTER TABLE gio_hang ADD CONSTRAINT fk_gio_hang_nguoi_dung 
  FOREIGN KEY (ma_nguoi_dung) REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE;

ALTER TABLE gio_hang ADD CONSTRAINT fk_gio_hang_mon_an 
  FOREIGN KEY (ma_mon_an) REFERENCES mon_an(ma_mon_an) ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX idx_mon_an_danh_muc ON mon_an(ma_danh_muc);
CREATE INDEX idx_mon_an_con_hang ON mon_an(con_hang);
CREATE INDEX idx_mon_an_dac_biet ON mon_an(mon_dac_biet);
CREATE INDEX idx_don_hang_nguoi_dung ON don_hang(ma_nguoi_dung);
CREATE INDEX idx_don_hang_trang_thai ON don_hang(trang_thai);
CREATE INDEX idx_chi_tiet_don_hang ON chi_tiet_don_hang(ma_don_hang);
CREATE INDEX idx_gio_hang_nguoi_dung ON gio_hang(ma_nguoi_dung);
CREATE INDEX idx_nguoi_dung_email ON nguoi_dung(email);
CREATE INDEX idx_danh_muc_hoat_dong ON danh_muc(dang_hoat_dong);
CREATE INDEX idx_danh_muc_thu_tu ON danh_muc(thu_tu_hien_thi);

-- Insert sample data
-- Insert Categories
INSERT INTO danh_muc (ma_danh_muc, ten_danh_muc, mo_ta, url_hinh_anh, thu_tu_hien_thi, dang_hoat_dong) VALUES
  (UUID(), 'Món Chính', 'Các món ăn chính phong phú và đa dạng', 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg', 1, TRUE),
  (UUID(), 'Món Khai Vị', 'Món khai vị ngon miệng để bắt đầu bữa ăn', 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', 2, TRUE),
  (UUID(), 'Đồ Uống', 'Các loại nước giải khát tươi mát', 'https://images.pexels.com/photos/1251175/pexels-photo-1251175.jpeg', 3, TRUE),
  (UUID(), 'Món Tráng Miệng', 'Món tráng miệng ngọt ngào', 'https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg', 4, TRUE),
  (UUID(), 'Món Đặc Biệt', 'Các món ăn đặc biệt của nhà hàng', 'https://images.pexels.com/photos/1099680/pexels-photo-1099680.jpeg', 5, TRUE);

-- Insert Dishes
INSERT INTO mon_an (ma_mon_an, ma_danh_muc, ten_mon_an, mo_ta, gia_tien, url_hinh_anh, con_hang, thoi_gian_chuan_bi, mon_dac_biet)
SELECT 
  UUID(),
  c.ma_danh_muc,
  d.ten_mon_an,
  d.mo_ta,
  d.gia_tien,
  d.url_hinh_anh,
  d.con_hang,
  d.thoi_gian_chuan_bi,
  d.mon_dac_biet
FROM (
  SELECT 
    'Món Chính' as ten_danh_muc,
    'Phở Bò Đặc Biệt' as ten_mon_an,
    'Phở bò truyền thống với nước dùng được ninh từ xương trong 12 tiếng' as mo_ta,
    85000 as gia_tien,
    'https://images.pexels.com/photos/1907228/pexels-photo-1907228.jpeg' as url_hinh_anh,
    TRUE as con_hang,
    15 as thoi_gian_chuan_bi,
    TRUE as mon_dac_biet
  UNION ALL
  SELECT 'Món Chính', 'Cơm Tấm Sườn Bì', 'Cơm tấm thơm ngon với sườn nướng và bì', 75000, 'https://images.pexels.com/photos/1702373/pexels-photo-1702373.jpeg', TRUE, 20, TRUE
  UNION ALL
  SELECT 'Món Chính', 'Bún Chả Hà Nội', 'Bún chả đặc trưng Hà Nội với thịt nướng thơm phức', 70000, 'https://images.pexels.com/photos/1907244/pexels-photo-1907244.jpeg', TRUE, 25, FALSE
  UNION ALL
  SELECT 'Món Chính', 'Bánh Mì Thịt Nướng', 'Bánh mì giòn rụm với thịt nướng và rau sống', 45000, 'https://images.pexels.com/photos/1893557/pexels-photo-1893557.jpeg', TRUE, 10, FALSE
  UNION ALL
  SELECT 'Món Chính', 'Mì Xào Hải Sản', 'Mì xào giòn với hải sản tươi ngon', 95000, 'https://images.pexels.com/photos/1907244/pexels-photo-1907244.jpeg', TRUE, 20, FALSE
  UNION ALL
  SELECT 'Món Chính', 'Cơm Chiên Dương Châu', 'Cơm chiên với tôm, trứng và xúc xích', 65000, 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg', TRUE, 15, FALSE
  UNION ALL
  SELECT 'Món Khai Vị', 'Gỏi Cuốn Tôm Thịt', 'Gỏi cuốn tươi mát với tôm và thịt (2 cuốn)', 40000, 'https://images.pexels.com/photos/2788792/pexels-photo-2788792.jpeg', TRUE, 10, FALSE
  UNION ALL
  SELECT 'Món Khai Vị', 'Chả Giò Chiên', 'Chả giò giòn rụm nhân thịt (5 cái)', 50000, 'https://images.pexels.com/photos/2313686/pexels-photo-2313686.jpeg', TRUE, 15, FALSE
  UNION ALL
  SELECT 'Món Khai Vị', 'Gỏi Ngó Sen Tôm Thịt', 'Gỏi ngó sen giòn ngọt với tôm và thịt', 60000, 'https://images.pexels.com/photos/1640770/pexels-photo-1640770.jpeg', TRUE, 15, TRUE
  UNION ALL
  SELECT 'Món Khai Vị', 'Nem Nướng Nha Trang', 'Nem nướng thơm phức đặc sản Nha Trang', 55000, 'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg', TRUE, 20, FALSE
  UNION ALL
  SELECT 'Đồ Uống', 'Cà Phê Sữa Đá', 'Cà phê phin truyền thống với sữa đá', 25000, 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Đồ Uống', 'Trà Chanh', 'Trá chanh tươi mát giải nhiệt', 20000, 'https://images.pexels.com/photos/1251175/pexels-photo-1251175.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Đồ Uống', 'Sinh Tố Bơ', 'Sinh tố bơ béo ngậy thơm ngon', 35000, 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Đồ Uống', 'Nước Dừa Tươi', 'Nước dừa tươi nguyên trái mát lạnh', 30000, 'https://images.pexels.com/photos/1337824/pexels-photo-1337824.jpeg', TRUE, 3, FALSE
  UNION ALL
  SELECT 'Đồ Uống', 'Nước Cam Ép', 'Nước cam tươi ép 100%', 35000, 'https://images.pexels.com/photos/1337824/pexels-photo-1337824.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Món Tráng Miệng', 'Chè Ba Màu', 'Chè ba màu truyền thống với đậu và thạch', 30000, 'https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Món Tráng Miệng', 'Bánh Flan', 'Bánh flan mềm mịn thơm ngon', 25000, 'https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg', TRUE, 5, FALSE
  UNION ALL
  SELECT 'Món Tráng Miệng', 'Kem Dừa', 'Kem dừa mát lạnh đặc trưng', 35000, 'https://images.pexels.com/photos/1352278/pexels-photo-1352278.jpeg', TRUE, 3, FALSE
  UNION ALL
  SELECT 'Món Đặc Biệt', 'Lẩu Thái Hải Sản', 'Lẩu Thái chua cay với hải sản tươi sống (2-3 người)', 350000, 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg', TRUE, 30, TRUE
  UNION ALL
  SELECT 'Món Đặc Biệt', 'Gà Nướng Mật Ong', 'Gà nướng nguyên con với mật ong thơm nức', 280000, 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg', TRUE, 40, TRUE
  UNION ALL
  SELECT 'Món Đặc Biệt', 'Bò Nướng Lúc Lắc', 'Bò Úc nướng lúc lắc với khoai tây chiên', 180000, 'https://images.pexels.com/photos/1639562/pexels-photo-1639562.jpeg', TRUE, 25, FALSE
) AS d(ten_danh_muc, ten_mon_an, mo_ta, gia_tien, url_hinh_anh, con_hang, thoi_gian_chuan_bi, mon_dac_biet)
JOIN danh_muc c ON c.ten_danh_muc = d.ten_danh_muc;

-- Create admin user (password: admin123)
INSERT INTO nguoi_dung (ma_nguoi_dung, email, ho_ten, vai_tro, mat_khau_bam) VALUES
  (UUID(), 'admin@fooddelivery.com', 'Quản trị viên', 'quan_tri', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8KzKz2K');

-- Show completion message
SELECT 'Database schema created successfully!' as message;
SELECT COUNT(*) as categories_count FROM danh_muc;
SELECT COUNT(*) as dishes_count FROM mon_an;
SELECT COUNT(*) as profiles_count FROM nguoi_dung;
