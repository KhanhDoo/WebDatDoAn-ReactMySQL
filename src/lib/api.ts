const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
import { GioHang } from '../lib/database.types'; 

// Khai báo Type/Interface dùng chung và chỉ export ở đây
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
export interface NguoiDung {
  ma_nguoi_dung: string;
  email: string;
  ho_ten: string | null;
  so_dien_thoai: string | null;
  dia_chi: string | null;
  vai_tro: string;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  public setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }
  public clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }
  public getToken() {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) {
        return { error: data.error || data.message || 'Request failed' };
      }
      return { data: data as T };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Network error' };
    }
  }

  // Các phương thức Auth trả đúng type
  async signUp(email: string, password: string, ho_ten: string) {
    const response = await this.request<{ user: NguoiDung; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, ho_ten }),
    });
    if (response.data?.token) this.setToken(response.data.token);
    return response;
  }

  async signIn(email: string, password: string) {
    const response = await this.request<{ user: NguoiDung; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.data?.token) this.setToken(response.data.token);
    return response;
  }

  async signOut() {
    this.clearToken();
    return { error: null };
  }

  async getCurrentUser() {
    return this.request<{ user: NguoiDung }>('/auth/me');
  }


  // ===================== PROFILE =====================
  async getProfile() {
    return this.request<NguoiDung>('/profiles/me');
  }

  async updateProfile(data: { ho_ten?: string; so_dien_thoai?: string; dia_chi?: string }) {
    return this.request<NguoiDung>('/profiles/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // ===================== CATEGORIES (danh_muc) =====================
  async getCategories(filters?: { dang_hoat_dong?: boolean }) {
    const params = new URLSearchParams();
    if (filters?.dang_hoat_dong !== undefined) {
      params.append('dang_hoat_dong', filters.dang_hoat_dong.toString());
    }
    const queryString = params.toString();
    const endpoint = queryString ? `/danh_muc?${queryString}` : '/danh_muc';
    return this.request(endpoint);
  }

  async getCategory(ma_danh_muc: string) {
    return this.request(`/danh_muc/${ma_danh_muc}`);
  }

  // ===================== MON_AN (dishes) =====================
  async getDishes(filters?: {
    ma_danh_muc?: string;
    con_hang?: boolean;
    mon_dac_biet?: boolean;
  }) {
    const params = new URLSearchParams();
    if (filters?.ma_danh_muc) params.append('ma_danh_muc', filters.ma_danh_muc);
    if (filters?.con_hang !== undefined) params.append('con_hang', filters.con_hang.toString());
    if (filters?.mon_dac_biet !== undefined) params.append('mon_dac_biet', filters.mon_dac_biet.toString());
    const queryString = params.toString();
    const endpoint = queryString ? `/mon_an?${queryString}` : '/mon_an';
    return this.request(endpoint);
  }

  async getDish(ma_mon_an: string) {
    return this.request(`/mon_an/${ma_mon_an}`);
  }

  // ===================== ORDER/ĐƠN HÀNG =====================
  async getOrders() {
    // User orders
    return this.request('/don_hang/ca_nhan');
  }

  async getOrder(ma_don_hang: string) {
    return this.request(`/don_hang/${ma_don_hang}`);
  }

  async createOrder(orderData: {
    dia_chi_giao_hang: string;
    so_dien_thoai_giao_hang: string;
    ghi_chu?: string;
    items: Array<{ ma_mon_an: string; so_luong: number; ghi_chu?: string }>;
  }) {
    return this.request('/don_hang', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(ma_don_hang: string, trang_thai: string) {
  return this.request(`/don_hang/${ma_don_hang}/trang_thai`, {
    method: 'PUT',
    body: JSON.stringify({ trang_thai }),
  });
}


  // ===================== ADMIN & OTHERS =====================
  // Các hàm quản trị cập nhật món ăn/danh mục... nếu muốn chặt chẽ type hãy tạo type detail thay vì any
  async createDish(dishData: unknown) {
    return this.request('/mon_an', {
      method: 'POST',
      body: JSON.stringify(dishData),
    });
  }
  async updateDish(ma_mon_an: string, dishData: unknown) {
    return this.request(`/mon_an/${ma_mon_an}`, {
      method: 'PUT',
      body: JSON.stringify(dishData),
    });
  }
  async deleteDish(ma_mon_an: string) {
    return this.request(`/mon_an/${ma_mon_an}`, {
      method: 'DELETE',
    });
  }
  async createCategory(categoryData: unknown) {
    return this.request('/danh_muc', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }
  async updateCategory(ma_danh_muc: string, categoryData: unknown) {
    return this.request(`/danh_muc/${ma_danh_muc}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }
  async deleteCategory(ma_danh_muc: string) {
    return this.request(`/danh_muc/${ma_danh_muc}`, {
      method: 'DELETE',
    });
  }

  // Lấy giỏ hàng của người dùng hiện tại
async getCart() {
  return this.request<GioHang[]>('/gio_hang/ca_nhan');
}

// Thêm món vào giỏ hàng
async addToCart(ma_mon_an: string, so_luong: number = 1) {
  return this.request<GioHang[]>('/gio_hang/add', {
    method: 'POST',
    body: JSON.stringify({ ma_mon_an, so_luong }),
  });
}

// Cập nhật số lượng món trong giỏ
async updateCartItem(ma_mon_an: string, so_luong: number) {
  return this.request<GioHang[]>('/gio_hang/update', {
    method: 'PUT',
    body: JSON.stringify({ ma_mon_an, so_luong }),
  });
}

// Xoá món khỏi giỏ hàng
async removeFromCart(ma_mon_an: string) {
  return this.request<GioHang[]>('/gio_hang/remove', {
    method: 'DELETE',
    body: JSON.stringify({ ma_mon_an }),
  });
}

// Xoá toàn bộ giỏ hàng
async clearCart() {
  return this.request('/gio_hang/clear', {
    method: 'DELETE',
  });
}
}

export const api = new ApiClient(API_BASE_URL);


// Gợi ý: Định nghĩa rõ ràng các type tham số cho hàm CRUD thay vì dùng 'any' hoặc 'unknown'.
