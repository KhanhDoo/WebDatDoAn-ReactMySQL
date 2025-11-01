const jwt = require('jsonwebtoken');
const db = require('../config/database');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Yêu cầu token truy cập' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user profile from database
    const [users] = await db.execute(
      'SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Không tìm thấy người dùng' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.vai_tro !== 'quan_tri') {
    return res.status(403).json({ error: 'Yêu cầu quyền quản trị' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
};
