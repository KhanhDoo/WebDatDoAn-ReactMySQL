const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's cart
router.get('/ca_nhan', authenticateToken, async (req, res) => {
  try {
    const [cartItems] = await db.execute(`
      SELECT g.*, m.ten_mon_an, m.gia_tien as gia_mon_an, m.url_hinh_anh, m.con_hang
      FROM gio_hang g
      LEFT JOIN mon_an m ON g.ma_mon_an = m.ma_mon_an
      WHERE g.ma_nguoi_dung = ?
      ORDER BY g.thoi_gian_tao DESC
    `, [req.user.ma_nguoi_dung]);

    res.json(cartItems);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Add item to cart
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { ma_mon_an, so_luong = 1 } = req.body;

    if (!ma_mon_an) {
      return res.status(400).json({ error: 'Mã món ăn là bắt buộc' });
    }

    // Check if dish exists and is available
    const [dishes] = await db.execute(
      'SELECT ma_mon_an, con_hang FROM mon_an WHERE ma_mon_an = ?',
      [ma_mon_an]
    );

    if (dishes.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    if (!dishes[0].con_hang) {
      return res.status(400).json({ error: 'Món ăn đã hết hàng' });
    }

    // Check if item already exists in cart
    const [existingItems] = await db.execute(
      'SELECT ma_gio_hang, so_luong FROM gio_hang WHERE ma_nguoi_dung = ? AND ma_mon_an = ?',
      [req.user.ma_nguoi_dung, ma_mon_an]
    );

    if (existingItems.length > 0) {
      // Update so_luong
      const newso_luong = existingItems[0].so_luong + so_luong;
      await db.execute(
        'UPDATE gio_hang SET so_luong = ?, thoi_gian_cap_nhat = NOW() WHERE ma_gio_hang = ?',
        [newso_luong, existingItems[0].ma_gio_hang]
      );
    } else {
      // Add new item
      await db.execute(
        `INSERT INTO gio_hang (ma_gio_hang, ma_nguoi_dung, ma_mon_an, so_luong, thoi_gian_tao, thoi_gian_cap_nhat)
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        [require('crypto').randomUUID(), req.user.ma_nguoi_dung, ma_mon_an, so_luong]
      );
    }

    res.json({ message: 'Thêm vào giỏ hàng thành công' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Update cart item so_luong
router.put('/update', authenticateToken, async (req, res) => {
  try {
    const { ma_mon_an, so_luong } = req.body;

    if (!ma_mon_an || so_luong === undefined) {
      return res.status(400).json({ error: 'Mã món ăn và số lượng là bắt buộc' });
    }

    if (so_luong <= 0) {
      // Remove item from cart
      await db.execute(
        'DELETE FROM gio_hang WHERE ma_nguoi_dung = ? AND ma_mon_an = ?',
        [req.user.ma_nguoi_dung, ma_mon_an]
      );
    } else {
      // Update so_luong
      await db.execute(
        'UPDATE gio_hang SET so_luong = ?, thoi_gian_cap_nhat = NOW() WHERE ma_nguoi_dung = ? AND ma_mon_an = ?',
        [so_luong, req.user.ma_nguoi_dung, ma_mon_an]
      );
    }

    res.json({ message: 'Cập nhật giỏ hàng thành công' });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Remove item from cart
router.delete('/remove', authenticateToken, async (req, res) => {
  try {
    const { ma_mon_an } = req.body;

    if (!ma_mon_an) {
      return res.status(400).json({ error: 'Mã món ăn là bắt buộc' });
    }

    await db.execute(
      'DELETE FROM gio_hang WHERE ma_nguoi_dung = ? AND ma_mon_an = ?',
      [req.user.ma_nguoi_dung, ma_mon_an]
    );

    res.json({ message: 'Xóa khỏi giỏ hàng thành công' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Clear cart
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM gio_hang WHERE ma_nguoi_dung = ?',
      [req.user.ma_nguoi_dung]
    );

    res.json({ message: 'Xóa giỏ hàng thành công' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

module.exports = router;