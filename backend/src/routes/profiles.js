const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { VAI_TRO, isValidRole, getRoleDisplayName } = require('../constants');

const router = express.Router();

// Get user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [profiles] = await db.execute(
      'SELECT ma_nguoi_dung, email, ho_ten, so_dien_thoai, dia_chi, vai_tro, thoi_gian_tao, thoi_gian_cap_nhat FROM nguoi_dung WHERE ma_nguoi_dung = ?',
      [req.user.ma_nguoi_dung]
    );

    if (profiles.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin người dùng' });
    }

    res.json(profiles[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Update user profile
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { ho_ten, so_dien_thoai, dia_chi } = req.body;

    await db.execute(
      'UPDATE nguoi_dung SET ho_ten = ?, so_dien_thoai = ?, dia_chi = ?, thoi_gian_cap_nhat = NOW() WHERE ma_nguoi_dung = ?',
      [ho_ten, so_dien_thoai, dia_chi, req.user.ma_nguoi_dung]
    );

    res.json({ message: 'Cập nhật thông tin thành công' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Change password
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại và mật khẩu mới là bắt buộc' });
    }

    // Get current password hash
    const [users] = await db.execute(
      'SELECT mat_khau_bam FROM nguoi_dung WHERE ma_nguoi_dung = ?',
      [req.user.ma_nguoi_dung]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, users[0].mat_khau_bam);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Update password
    await db.execute(
      'UPDATE nguoi_dung SET mat_khau_bam = ?, thoi_gian_cap_nhat = NOW() WHERE ma_nguoi_dung = ?',
      [hashedPassword, req.user.ma_nguoi_dung]
    );

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Get all profiles (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [profiles] = await db.execute(
      'SELECT ma_nguoi_dung, email, ho_ten, so_dien_thoai, dia_chi, vai_tro, thoi_gian_tao, thoi_gian_cap_nhat FROM nguoi_dung ORDER BY thoi_gian_tao DESC'
    );

    res.json(profiles);
  } catch (error) {
    console.error('Get profiles error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Update user role (admin only)
router.put('/:id/role', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { vai_tro } = req.body;

    if (!isValidRole(vai_tro)) {
      return res.status(400).json({ error: 'Vai trò không hợp lệ' });
    }

    await db.execute(
      'UPDATE nguoi_dung SET vai_tro = ?, thoi_gian_cap_nhat = NOW() WHERE ma_nguoi_dung = ?',
      [vai_tro, req.params.id]
    );

    res.json({ message: 'Cập nhật vai trò người dùng thành công' });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

module.exports = router;