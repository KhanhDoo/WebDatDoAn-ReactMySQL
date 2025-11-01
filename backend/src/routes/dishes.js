const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all dishes (public)
router.get('/', async (req, res) => {
  try {
    const { ma_danh_muc, con_hang, mon_dac_biet } = req.query;
    
    let query = `
      SELECT d.*, c.ten_danh_muc as category_name 
      FROM mon_an d 
      LEFT JOIN danh_muc c ON d.ma_danh_muc = c.ma_danh_muc
      WHERE 1=1
    `;
    const params = [];

    if (ma_danh_muc) {
      query += ' AND d.ma_danh_muc = ?';
      params.push(ma_danh_muc);
    }

    if (con_hang !== undefined) {
      query += ' AND d.con_hang = ?';
      params.push(con_hang === 'true');
    }

    if (mon_dac_biet !== undefined) {
      query += ' AND d.mon_dac_biet = ?';
      params.push(mon_dac_biet === 'false');
    }

    query += ' ORDER BY d.mon_dac_biet DESC, d.thoi_gian_tao DESC';

    const [dishes] = await db.execute(query, params);
    res.json(dishes);
  } catch (error) {
    console.error('Get dishes error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Get single dish (public)
router.get('/:id', async (req, res) => {
  try {
    const [dishes] = await db.execute(
      `SELECT d.*, c.ten_danh_muc as category_name 
       FROM mon_an d 
       LEFT JOIN danh_muc c ON d.ma_danh_muc = c.ma_danh_muc 
       WHERE d.ma_mon_an = ?`,
      [req.params.id]
    );

    if (dishes.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    res.json(dishes[0]);
  } catch (error) {
    console.error('Get dish error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Create dish (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      ten_mon_an,
      mo_ta,
      gia_tien,
      ma_danh_muc,
      url_hinh_anh,
      con_hang = true,
      thoi_gian_chuan_bi = 30,
      mon_dac_biet = false
    } = req.body;

    if (!ten_mon_an || !gia_tien) {
      return res.status(400).json({ error: 'Tên món ăn và giá tiền là bắt buộc' });
    }

    const dishId = require('crypto').randomUUID();

    await db.execute(
      `INSERT INTO mon_an (ma_mon_an, ten_mon_an, mo_ta, gia_tien, ma_danh_muc, url_hinh_anh, con_hang, thoi_gian_chuan_bi, mon_dac_biet, thoi_gian_tao, thoi_gian_cap_nhat)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [dishId, ten_mon_an, mo_ta, gia_tien, ma_danh_muc, url_hinh_anh, con_hang, thoi_gian_chuan_bi, mon_dac_biet]
    );

    res.status(201).json({
      message: 'Tạo món ăn thành công',
      dish: {
        ma_mon_an: dishId,
        ten_mon_an,
        mo_ta,
        gia_tien,
        ma_danh_muc,
        url_hinh_anh,
        con_hang,
        thoi_gian_chuan_bi,
        mon_dac_biet
      }
    });
  } catch (error) {
    console.error('Create dish error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Update dish (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      ten_mon_an,
      mo_ta,
      gia_tien,
      ma_danh_muc,
      url_hinh_anh,
      con_hang,
      thoi_gian_chuan_bi,
      mon_dac_biet
    } = req.body;

    await db.execute(
      `UPDATE mon_an 
       SET ten_mon_an = ?, mo_ta = ?, gia_tien = ?, ma_danh_muc = ?, url_hinh_anh = ?, 
           con_hang = ?, thoi_gian_chuan_bi = ?, mon_dac_biet = ?, thoi_gian_cap_nhat = NOW()
       WHERE ma_mon_an = ?`,
      [ten_mon_an, mo_ta, gia_tien, ma_danh_muc, url_hinh_anh, con_hang, thoi_gian_chuan_bi, mon_dac_biet, req.params.id]
    );

    res.json({ message: 'Cập nhật món ăn thành công' });
  } catch (error) {
    console.error('Update dish error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Delete dish (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM mon_an WHERE ma_mon_an = ?', [req.params.id]);
    res.json({ message: 'Xóa món ăn thành công' });
  } catch (error) {
    console.error('Delete dish error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

module.exports = router;