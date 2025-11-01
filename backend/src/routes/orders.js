const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { TRANG_THAI_DON_HANG, isValidOrderStatus, getOrderStatusDisplayName } = require('../constants');

const router = express.Router();

// Get all orders (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [orders] = await db.execute(`
      SELECT d.*, n.ho_ten, n.email, n.so_dien_thoai
      FROM don_hang d
      LEFT JOIN nguoi_dung n ON d.ma_nguoi_dung = n.ma_nguoi_dung
      ORDER BY d.thoi_gian_tao DESC
    `);

    // Get order items for each order
    for (let order of orders) {
      const [orderItems] = await db.execute(`
        SELECT c.*, m.ten_mon_an as ten_mon_an, m.url_hinh_anh 
        FROM chi_tiet_don_hang c
        LEFT JOIN mon_an m ON c.ma_mon_an = m.ma_mon_an
        WHERE c.ma_don_hang = ?
      `, [order.ma_don_hang]);
      order.chi_tiet_don_hang = orderItems;
    }

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Get user's orders
router.get('/don_hang', authenticateToken, async (req, res) => {
  try {
    const [orders] = await db.execute(
      'SELECT * FROM don_hang WHERE ma_nguoi_dung = ? ORDER BY thoi_gian_tao DESC',
      [req.user.ma_nguoi_dung]
    );

    // Get order items for each order
    for (let order of orders) {
      const [orderItems] = await db.execute(`
        SELECT c.*, m.ten_mon_an as ten_mon_an, m.url_hinh_anh 
        FROM chi_tiet_don_hang c
        LEFT JOIN mon_an m ON c.ma_mon_an = m.ma_mon_an
        WHERE c.ma_don_hang = ?
      `, [order.ma_don_hang]);
      order.chi_tiet_don_hang = orderItems;
    }

    res.json(orders);
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Get single order
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [orders] = await db.execute(
      'SELECT * FROM don_hang WHERE ma_don_hang = ?',
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    const order = orders[0];

    // Check if user can access this order
    if (req.user.vai_tro !== 'quan_tri' && order.ma_nguoi_dung !== req.user.ma_nguoi_dung) {
      return res.status(403).json({ error: 'Không có quyền truy cập' });
    }

    // Get order items
    const [orderItems] = await db.execute(`
      SELECT c.*, m.ten_mon_an as ten_mon_an, m.url_hinh_anh 
      FROM chi_tiet_don_hang c
      LEFT JOIN mon_an m ON c.ma_mon_an = m.ma_mon_an
      WHERE c.ma_don_hang = ?
    `, [order.ma_don_hang]);

    order.chi_tiet_don_hang = orderItems;

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      dia_chi_giao_hang,
      so_dien_thoai_giao_hang,
      ghi_chu,
      items
    } = req.body;

    if (!dia_chi_giao_hang || !so_dien_thoai_giao_hang || !items || items.length === 0) {
      return res.status(400).json({ 
        error: 'Địa chỉ giao hàng, số điện thoại và món ăn là bắt buộc' 
      });
    }

    // Calculate total amount
    let tong_tien = 0;
    for (const item of items) {
      const [dishes] = await connection.execute(
        'SELECT gia_tien FROM mon_an WHERE ma_mon_an = ? AND con_hang = true',
        [item.ma_mon_an]
      );

      if (dishes.length === 0) {
        throw new Error(`Món ăn ${item.ma_mon_an} không tồn tại hoặc đã hết hàng`);
      }

      const thanh_tien = dishes[0].gia_tien * item.so_luong;
      tong_tien += thanh_tien;
    }

    // Create order
    const orderId = require('crypto').randomUUID();
    await connection.execute(
      `INSERT INTO don_hang (ma_don_hang, ma_nguoi_dung, trang_thai, tong_tien, dia_chi_giao_hang, so_dien_thoai_giao_hang, ghi_chu, thoi_gian_tao, thoi_gian_cap_nhat)
       VALUES (?, ?, 'cho_xac_nhan', ?, ?, ?, ?, NOW(), NOW())`,
      [orderId, req.user.ma_nguoi_dung, tong_tien, dia_chi_giao_hang, so_dien_thoai_giao_hang, ghi_chu]
    );

    // Create order items
    for (const item of items) {
      const [dishes] = await connection.execute(
        'SELECT gia_tien FROM mon_an WHERE ma_mon_an = ?',
        [item.ma_mon_an]
      );

      const don_gia = dishes[0].gia_tien;
      const thanh_tien = don_gia * item.so_luong;

      await connection.execute(
        `INSERT INTO chi_tiet_don_hang (ma_chi_tiet, ma_don_hang, ma_mon_an, so_luong, don_gia, thanh_tien, ghi_chu)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          require('crypto').randomUUID(),
          orderId,
          item.ma_mon_an,
          item.so_luong,
          don_gia,
          thanh_tien,
          item.ghi_chu || null
        ]
      );
    }

    // Clear user's cart
    await connection.execute(
      'DELETE FROM gio_hang WHERE ma_nguoi_dung = ?',
      [req.user.ma_nguoi_dung]
    );

    await connection.commit();

    res.status(201).json({
      message: 'Tạo đơn hàng thành công',
      order: {
        ma_don_hang: orderId,
        tong_tien: tong_tien,
        trang_thai: 'cho_xac_nhan'
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create order error:', error);
    res.status(500).json({ error: error.message || 'Lỗi máy chủ nội bộ' });
  } finally {
    connection.release();
  }
});

// Update order status (admin only)
router.put('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!isValidOrderStatus(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    await db.execute(
      'UPDATE don_hang SET trang_thai = ?, thoi_gian_cap_nhat = NOW() WHERE ma_don_hang = ?',
      [status, req.params.id]
    );

    res.json({ message: 'Cập nhật trạng thái đơn hàng thành công' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

module.exports = router;