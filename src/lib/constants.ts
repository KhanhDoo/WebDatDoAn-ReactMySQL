// Constants for Vietnamese Food Delivery Platform

// User roles
export const VAI_TRO = {
  KHACH_HANG: 'khach_hang',
  QUAN_TRI: 'quan_tri'
} as const;

// Order status
export const TRANG_THAI_DON_HANG = {
  CHO_XAC_NHAN: 'cho_xac_nhan',
  DA_XAC_NHAN: 'da_xac_nhan',
  DANG_CHUAN_BI: 'dang_chuan_bi',
  DANG_GIAO_HANG: 'dang_giao_hang',
  HOAN_THANH: 'hoan_thanh',
  DA_HUY: 'da_huy'
} as const;

// Order status display names
export const TRANG_THAI_DON_HANG_HIEN_THI = {
  [TRANG_THAI_DON_HANG.CHO_XAC_NHAN]: 'Chờ xác nhận',
  [TRANG_THAI_DON_HANG.DA_XAC_NHAN]: 'Đã xác nhận',
  [TRANG_THAI_DON_HANG.DANG_CHUAN_BI]: 'Đang chuẩn bị',
  [TRANG_THAI_DON_HANG.DANG_GIAO_HANG]: 'Đang giao hàng',
  [TRANG_THAI_DON_HANG.HOAN_THANH]: 'Hoàn thành',
  [TRANG_THAI_DON_HANG.DA_HUY]: 'Đã hủy'
} as const;

// User role display names
export const VAI_TRO_HIEN_THI = {
  [VAI_TRO.KHACH_HANG]: 'Khách hàng',
  [VAI_TRO.QUAN_TRI]: 'Quản trị viên'
} as const;

export const isValidRole = (role: string): boolean => {
  return Object.values(VAI_TRO).includes(role as typeof VAI_TRO[keyof typeof VAI_TRO]);
};

export const isValidOrderStatus = (status: string): boolean => {
  return Object.values(TRANG_THAI_DON_HANG).includes(status as typeof TRANG_THAI_DON_HANG[keyof typeof TRANG_THAI_DON_HANG]);
};


// Get display name for role
export const getRoleDisplayName = (role: string): string => {
  return VAI_TRO_HIEN_THI[role as keyof typeof VAI_TRO_HIEN_THI] || role;
};

// Get display name for order status
export const getOrderStatusDisplayName = (status: string): string => {
  return TRANG_THAI_DON_HANG_HIEN_THI[status as keyof typeof TRANG_THAI_DON_HANG_HIEN_THI] || status;
};

// Get all order statuses for dropdowns
export const getAllOrderStatuses = () => {
  return Object.entries(TRANG_THAI_DON_HANG_HIEN_THI).map(([value, label]) => ({
    value,
    label
  }));
};

// Get all roles for dropdowns
export const getAllRoles = () => {
  return Object.entries(VAI_TRO_HIEN_THI).map(([value, label]) => ({
    value,
    label
  }));
};

// Type definitions
export type VaiTro = typeof VAI_TRO[keyof typeof VAI_TRO];
export type TrangThaiDonHang = typeof TRANG_THAI_DON_HANG[keyof typeof TRANG_THAI_DON_HANG];
