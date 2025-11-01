export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface NguoiDung {
  ma_nguoi_dung: string;
  email: string;
  ho_ten: string;
  so_dien_thoai?: string;
  dia_chi?: string;
  vai_tro: 'khach_hang' | 'quan_tri';
  mat_khau_bam: string;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
}

export interface MonAn {
  ma_mon_an: string;
  ma_danh_muc?: string;
  ten_mon_an: string;
  mo_ta?: string;
  gia_tien: number;
  url_hinh_anh?: string;
  con_hang: boolean;
  thoi_gian_chuan_bi: number;
  mon_dac_biet: boolean;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
}

export interface DonHang {
  ma_don_hang: string;
  ma_nguoi_dung: string;
  trang_thai: 'cho_xac_nhan' | 'da_xac_nhan' | 'dang_chuan_bi' | 'dang_giao_hang' | 'hoan_thanh' | 'da_huy';
  tong_tien: number;
  dia_chi_giao_hang: string;
  so_dien_thoai_giao_hang: string;
  ghi_chu?: string;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
  chi_tiet_don_hang: ChiTietDonHang[];
}

export interface ChiTietDonHang {
  ma_chi_tiet: string;
  ma_don_hang: string;
  ma_mon_an: string;
  so_luong: number;
  don_gia: number;
  thanh_tien: number;
  ghi_chu?: string;
  mon_an?: MonAn; 
}

export interface GioHang {
  ma_gio_hang: string;
  ma_nguoi_dung: string;
  ma_mon_an: string;
  so_luong: number;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
  ten_mon_an: string;
  gia_mon_an: number;
  url_hinh_anh: string | null;
  con_hang: boolean;
}

export interface DanhMuc {
  ma_danh_muc: string;
  ten_danh_muc: string;
  mo_ta?: string;
  url_hinh_anh?: string;
  thu_tu_hien_thi: number;
  dang_hoat_dong: boolean;
  thoi_gian_tao: string;
}
