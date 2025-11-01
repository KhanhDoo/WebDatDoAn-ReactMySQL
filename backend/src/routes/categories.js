const express = require('express');
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all categories (public)
router.get('/', async (req, res) => {
  try {
    const { dang_hoat_dong } = req.query;
    
    let query = 'SELECT * FROM danh_muc WHERE 1=1';
    const params = [];

    if (dang_hoat_dong !== undefined) {
      query += ' AND dang_hoat_dong = ?';
      params.push(dang_hoat_dong === 'true');
    }

    query += ' ORDER BY thu_tu_hien_thi, thoi_gian_tao';

    const [categories] = await db.execute(query, params);
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Get single category (public)
router.get('/:id', async (req, res) => {
  try {
    const [categories] = await db.execute(
      'SELECT * FROM danh_muc WHERE ma_danh_muc = ?',
      [req.params.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy danh mục' });
    }

    res.json(categories[0]);
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Create category (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      ten_danh_muc,
      mo_ta,
      url_hinh_anh,
      thu_tu_hien_thi = 0,
      dang_hoat_dong = true
    } = req.body;

    if (!ten_danh_muc) {
      return res.status(400).json({ error: 'Tên danh mục là bắt buộc' });
    }

    const categoryId = require('crypto').randomUUID();

    await db.execute(
      `INSERT INTO danh_muc (ma_danh_muc, ten_danh_muc, mo_ta, url_hinh_anh, thu_tu_hien_thi, dang_hoat_dong, thoi_gian_tao)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [categoryId, ten_danh_muc, mo_ta, url_hinh_anh, thu_tu_hien_thi, dang_hoat_dong]
    );

    res.status(201).json({
      message: 'Tạo danh mục thành công',
      category: {
        ma_danh_muc: categoryId,
        ten_danh_muc,
        mo_ta,
        url_hinh_anh,
        thu_tu_hien_thi,
        dang_hoat_dong
      }
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Update category (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      ten_danh_muc,
      mo_ta,
      url_hinh_anh,
      thu_tu_hien_thi,
      dang_hoat_dong
    } = req.body;

    await db.execute(
      `UPDATE danh_muc 
       SET ten_danh_muc = ?, mo_ta = ?, url_hinh_anh = ?, thu_tu_hien_thi = ?, dang_hoat_dong = ?
       WHERE ma_danh_muc = ?`,
      [ten_danh_muc, mo_ta, url_hinh_anh, thu_tu_hien_thi, dang_hoat_dong, req.params.id]
    );

    res.json({ message: 'Cập nhật danh mục thành công' });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Delete category (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await db.execute('DELETE FROM danh_muc WHERE ma_danh_muc = ?', [req.params.id]);
    res.json({ message: 'Xóa danh mục thành công' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

module.exports = router;