const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, ho_ten } = req.body;

    if (!email || !password || !ho_ten) {
      return res.status(400).json({ error: 'Email, mật khẩu và họ tên là bắt buộc' });
    }

    // Check if user already exists
    const [existingUsers] = await db.execute(
      'SELECT ma_nguoi_dung FROM nguoi_dung WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'Người dùng đã tồn tại' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Generate UUID for user ID
    const userId = require('crypto').randomUUID();

    // Create user profile
    await db.execute(
      `INSERT INTO nguoi_dung (ma_nguoi_dung, email, ho_ten, vai_tro, mat_khau_bam, thoi_gian_tao, thoi_gian_cap_nhat) 
       VALUES (?, ?, ?, 'khach_hang', ?, NOW(), NOW())`,
      [userId, email, ho_ten, hashedPassword]
    );

    // Generate JWT token
    const token = jwt.sign(
      { userId, email, role: 'khach_hang' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'Tạo tài khoản thành công',
      token,
      user: {
        id: userId,
        email,
        full_name: ho_ten,
        role: 'khach_hang'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    // Get user from database
    const [users] = await db.execute(
      'SELECT * FROM nguoi_dung WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Thông tin đăng nhập không hợp lệ' });
    }

    const user = users[0];

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.mat_khau_bam);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Thông tin đăng nhập không hợp lệ' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.ma_nguoi_dung, email: user.email, role: user.vai_tro },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user.ma_nguoi_dung,
        email: user.email,
        full_name: user.ho_ten,
        role: user.vai_tro
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user.ma_nguoi_dung,
        email: req.user.email,
        full_name: req.user.ho_ten,
        role: req.user.vai_tro
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ' });
  }
});

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({ message: 'Đăng xuất thành công' });
});

module.exports = router;
