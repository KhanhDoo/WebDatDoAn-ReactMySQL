// Constants for Vietnamese Food Delivery Platform

// User roles
const VAI_TRO = {
  KHACH_HANG: 'khach_hang',
  QUAN_TRI: 'quan_tri'
};

// Order status
const TRANG_THAI_DON_HANG = {
  CHO_XAC_NHAN: 'cho_xac_nhan',
  DA_XAC_NHAN: 'da_xac_nhan',
  DANG_CHUAN_BI: 'dang_chuan_bi',
  DANG_GIAO_HANG: 'dang_giao_hang',
  HOAN_THANH: 'hoan_thanh',
  DA_HUY: 'da_huy'
};

// Order status display names
const TRANG_THAI_DON_HANG_HIEN_THI = {
  [TRANG_THAI_DON_HANG.CHO_XAC_NHAN]: 'Chờ xác nhận',
  [TRANG_THAI_DON_HANG.DA_XAC_NHAN]: 'Đã xác nhận',
  [TRANG_THAI_DON_HANG.DANG_CHUAN_BI]: 'Đang chuẩn bị',
  [TRANG_THAI_DON_HANG.DANG_GIAO_HANG]: 'Đang giao hàng',
  [TRANG_THAI_DON_HANG.HOAN_THANH]: 'Hoàn thành',
  [TRANG_THAI_DON_HANG.DA_HUY]: 'Đã hủy'
};

// User role display names
const VAI_TRO_HIEN_THI = {
  [VAI_TRO.KHACH_HANG]: 'Khách hàng',
  [VAI_TRO.QUAN_TRI]: 'Quản trị viên'
};

// Validation functions
const isValidRole = (role) => {
  return Object.values(VAI_TRO).includes(role);
};

const isValidOrderStatus = (status) => {
  return Object.values(TRANG_THAI_DON_HANG).includes(status);
};

// Get display name for role
const getRoleDisplayName = (role) => {
  return VAI_TRO_HIEN_THI[role] || role;
};

// Get display name for order status
const getOrderStatusDisplayName = (status) => {
  return TRANG_THAI_DON_HANG_HIEN_THI[status] || status;
};

// Get all order statuses for dropdowns
const getAllOrderStatuses = () => {
  return Object.entries(TRANG_THAI_DON_HANG_HIEN_THI).map(([value, label]) => ({
    value,
    label
  }));
};

// Get all roles for dropdowns
const getAllRoles = () => {
  return Object.entries(VAI_TRO_HIEN_THI).map(([value, label]) => ({
    value,
    label
  }));
};

module.exports = {
  VAI_TRO,
  TRANG_THAI_DON_HANG,
  TRANG_THAI_DON_HANG_HIEN_THI,
  VAI_TRO_HIEN_THI,
  isValidRole,
  isValidOrderStatus,
  getRoleDisplayName,
  getOrderStatusDisplayName,
  getAllOrderStatuses,
  getAllRoles
};
