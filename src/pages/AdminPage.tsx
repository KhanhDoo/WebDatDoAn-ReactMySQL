import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { getAllOrderStatuses } from '../lib/constants';

interface Dish {
  ma_mon_an: string;
  ma_danh_muc: string | null;
  ten_mon_an: string;
  mo_ta: string | null;
  gia_tien: number;
  url_hinh_anh: string | null;
  con_hang: boolean;
  thoi_gian_chuan_bi: number;
  mon_dac_biet: boolean;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
}

interface Category {
  ma_danh_muc: string;
  ten_danh_muc: string;
  mo_ta: string | null;
  url_hinh_anh: string | null;
  thu_tu_hien_thi: number;
  dang_hoat_dong: boolean;
  thoi_gian_tao: string;
}

interface OrderItem {
  ma_chi_tiet: string;
  ma_don_hang: string;
  ma_mon_an: string;
  so_luong: number;
  don_gia: number;
  thanh_tien: number;
  ghi_chu: string | null;
  dish_name: string;
  dish_image: string | null;
}

interface Order {
  ma_don_hang: string;
  ma_nguoi_dung: string;
  trang_thai: string;
  tong_tien: number;
  dia_chi_giao_hang: string;
  so_dien_thoai_giao_hang: string;
  ghi_chu: string | null;
  thoi_gian_tao: string;
  thoi_gian_cap_nhat: string;
  chi_tiet_don_hang: OrderItem[];
  ho_ten: string;
  email: string;
  so_dien_thoai: string | null;
}

interface AdminPageProps {
  onNavigate: (page: string) => void;
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'dishes' | 'orders' | 'categories'>('dishes');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Dishes form
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [showDishForm, setShowDishForm] = useState(false);

  // Categories form
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      onNavigate('home');
      return;
    }
    loadData();
    // eslint-disable-next-line
  }, [isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dishesResponse, categoriesResponse, ordersResponse] = await Promise.all([
        api.getDishes(),
        api.getCategories(),
        api.getOrders()
      ]);

      if (dishesResponse.data) {
        setDishes(dishesResponse.data);
      } else {
        setDishes([]);
      }
      
      if (categoriesResponse.data) {
        setCategories(categoriesResponse.data);
      }else {
        setCategories([]); 
      }
            
      if (ordersResponse.data) {
        setOrders(ordersResponse.data);
      } else {
        setOrders([]); 
      }

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Dish Handlers
  const handleSaveDish = async (dishData: Partial<Dish>) => {
    try {
      let response;
      if (editingDish) {
        response = await api.updateDish(editingDish.ma_mon_an, dishData);
      } else {
        response = await api.createDish(dishData);
      }
      
      if (response.error) {
        alert('Không thể lưu món ăn: ' + response.error);
        return;
      }
      
      await loadData();
      setEditingDish(null);
      setShowDishForm(false);
    } catch (error) {
      console.error('Error saving dish:', error);
      alert('Không thể lưu món ăn');
    }
  };

  const handleDeleteDish = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa món ăn này?')) return;
    try {
      const response = await api.deleteDish(id);
      if (response.error) {
        alert('Không thể xóa món ăn: ' + response.error);
        return;
      }
      await loadData();
    } catch (error) {
      console.error('Error deleting dish:', error);
      alert('Không thể xóa món ăn');
    }
  };

  // Category Handlers
  const handleSaveCategory = async (categoryData: Partial<Category>) => {
    try {
      let response;
      if (editingCategory) {
        response = await api.updateCategory(editingCategory.ma_danh_muc, categoryData);
      } else {
        response = await api.createCategory(categoryData);
      }
      
      if (response.error) {
        alert('Không thể lưu danh mục: ' + response.error);
        return;
      }
      
      await loadData();
      setEditingCategory(null);
      setShowCategoryForm(false);
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Không thể lưu danh mục');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa danh mục này?')) return;
    try {
      const response = await api.deleteCategory(id);
      if (response.error) {
        alert('Không thể xóa danh mục: ' + response.error);
        return;
      }
      await loadData();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Không thể xóa danh mục');
    }
  };

  // Order status handler
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await api.updateOrderStatus(orderId, status);
      if (response.error) {
        alert('Không thể cập nhật trạng thái đơn hàng: ' + response.error);
        return;
      }
      await loadData();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Không thể cập nhật trạng thái đơn hàng');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Quản lý hệ thống</h1>
        {/* Tab navigation */}
        <div className="mb-6 flex space-x-4">
          <button
            onClick={() => setActiveTab('dishes')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'dishes'
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Quản lý món ăn
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'categories'
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Quản lý danh mục
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Quản lý đơn hàng
          </button>
        </div>

        {/* Quản lý món ăn */}
        {activeTab === 'dishes' && (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                Danh sách món ăn ({dishes.length})
              </h2>
              <button
                onClick={() => {
                  setEditingDish(null);
                  setShowDishForm(true);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Thêm món mới</span>
              </button>
            </div>

            {showDishForm && (
              <DishForm
                dish={editingDish}
                categories={categories}
                onSave={handleSaveDish}
                onCancel={() => {
                  setShowDishForm(false);
                  setEditingDish(null);
                }}
              />
            )}

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Món ăn
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Giá
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dishes.map(dish => (
                    <tr key={dish.ma_mon_an}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            src={dish.url_hinh_anh || ''}
                            alt={dish.ten_mon_an}
                            className="w-12 h-12 object-cover rounded-lg mr-3"
                          />
                          <div>
                            <div className="font-semibold text-gray-800">{dish.ten_mon_an}</div>
                            <div className="text-sm text-gray-500">{dish.mo_ta}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-orange-600">
                          {formatPrice(dish.gia_tien)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            dish.con_hang
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {dish.con_hang ? 'Còn hàng' : 'Hết hàng'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => {
                            setEditingDish(dish);
                            setShowDishForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDish(dish.ma_mon_an)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quản lý đơn hàng */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Danh sách đơn hàng ({orders.length})
            </h2>
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.ma_don_hang} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-mono text-sm font-semibold text-gray-800">
                        #{order.ma_don_hang.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Khách hàng: {order.ho_ten || order.email}
                      </p>
                      <p className="text-sm text-gray-600">
                        SĐT: {order.so_dien_thoai_giao_hang}
                      </p>
                      <p className="text-sm text-gray-600">
                        Địa chỉ: {order.dia_chi_giao_hang}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-orange-600">
                        {formatPrice(order.tong_tien)}
                      </p>
                      <select
                        value={order.trang_thai}
                        onChange={(e) => handleUpdateOrderStatus(order.ma_don_hang, e.target.value)}
                        className="mt-2 px-3 py-1 border border-gray-300 rounded-md text-sm"
                      >
                        {getAllOrderStatuses().map(status => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Món ăn:</p>
                    {order.chi_tiet_don_hang.map(item => (
                      <div key={item.ma_chi_tiet} className="text-sm text-gray-600 mb-1">
                        {item.dish_name} x {item.so_luong} = {formatPrice(item.thanh_tien)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quản lý danh mục */}
        {activeTab === 'categories' && (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">
                Danh mục món ăn ({categories.length})
              </h2>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setShowCategoryForm(true);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Thêm danh mục mới</span>
              </button>
            </div>
            {showCategoryForm && (
              <CategoryForm
                category={editingCategory}
                onSave={handleSaveCategory}
                onCancel={() => {
                  setShowCategoryForm(false);
                  setEditingCategory(null);
                }}
              />
            )}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thứ tự</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên danh mục</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hình ảnh</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categories.map(cat => (
                    <tr key={cat.ma_danh_muc}>
                      <td className="px-6 py-4 whitespace-nowrap">{cat.thu_tu_hien_thi}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-800">{cat.ten_danh_muc}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {cat.url_hinh_anh ? (
                          <img src={cat.url_hinh_anh} alt={cat.ten_danh_muc} className="w-12 h-12 object-cover rounded-lg" />
                        ) : (
                          <span className="text-gray-400">Không có</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            cat.dang_hoat_dong ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {cat.dang_hoat_dong ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => { setEditingCategory(cat); setShowCategoryForm(true); }}
                          className="text-blue-600 hover:text-blue-800 mr-3"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.ma_danh_muc)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Form món ăn
function DishForm({
  dish,
  categories,
  onSave,
  onCancel,
}: {
  dish: Dish | null;
  categories: Category[];
  onSave: (data: Partial<Dish>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<Dish>>(
    dish || {
      ten_mon_an: '',
      mo_ta: '',
      gia_tien: 0,
      ma_danh_muc: categories[0]?.ma_danh_muc,
      url_hinh_anh: '',
      con_hang: true,
      thoi_gian_chuan_bi: 30,
      mon_dac_biet: false,
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold mb-4">
        {dish ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên món ăn *
            </label>
            <input
              type="text"
              required
              value={formData.ten_mon_an}
              onChange={(e) => setFormData({ ...formData, ten_mon_an: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Giá (VNĐ) *
            </label>
            <input
              type="number"
              required
              value={formData.gia_tien}
              onChange={(e) => setFormData({ ...formData, gia_tien: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mô tả
          </label>
          <textarea
            value={formData.mo_ta || ''}
            onChange={(e) => setFormData({ ...formData, mo_ta: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Danh mục
            </label>
            <select
              value={formData.ma_danh_muc || ''}
              onChange={(e) => setFormData({ ...formData, ma_danh_muc: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {categories.map(cat => (
                <option key={cat.ma_danh_muc} value={cat.ma_danh_muc}>
                  {cat.ten_danh_muc}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Thời gian chuẩn bị (phút)
            </label>
            <input
              type="number"
              value={formData.thoi_gian_chuan_bi}
              onChange={(e) =>
                setFormData({ ...formData, thoi_gian_chuan_bi: parseInt(e.target.value) })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            URL hình ảnh
          </label>
          <input
            type="url"
            value={formData.url_hinh_anh || ''}
            onChange={(e) => setFormData({ ...formData, url_hinh_anh: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="https://images.pexels.com/..."
          />
        </div>
        <div className="flex items-center space-x-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.con_hang}
              onChange={(e) => setFormData({ ...formData, con_hang: e.target.checked })}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Còn hàng</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.mon_dac_biet}
              onChange={(e) => setFormData({ ...formData, mon_dac_biet: e.target.checked })}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Món đặc biệt</span>
          </label>
        </div>
        <div className="flex space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            <X className="w-5 h-5" />
            <span>Hủy</span>
          </button>
          <button
            type="submit"
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            <Save className="w-5 h-5" />
            <span>Lưu</span>
          </button>
        </div>
      </form>
    </div>
  );
}

// Form danh mục
function CategoryForm({
  category,
  onSave,
  onCancel,
}: {
  category: Category | null;
  onSave: (data: Partial<Category>) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Partial<Category>>(category || {
    ten_danh_muc: '',
    thu_tu_hien_thi: 0,
    url_hinh_anh: '',
    dang_hoat_dong: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold mb-4">{category ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên danh mục *</label>
          <input
            type="text"
            required
            value={formData.ten_danh_muc}
            onChange={e => setFormData({ ...formData, ten_danh_muc: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thứ tự hiển thị</label>
          <input
            type="number"
            value={formData.thu_tu_hien_thi || 0}
            onChange={e => setFormData({ ...formData, thu_tu_hien_thi: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hình ảnh danh mục</label>
          <input
            type="url"
            value={formData.url_hinh_anh || ''}
            onChange={e => setFormData({ ...formData, url_hinh_anh: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="https://images.pexels.com/..."
          />
        </div>
        <div className="flex items-center space-x-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.dang_hoat_dong ?? true}
              onChange={e => setFormData({ ...formData, dang_hoat_dong: e.target.checked })}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">Hoạt động</span>
          </label>
        </div>
        <div className="flex space-x-3 pt-4">
          <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Hủy</button>
          <button type="submit" className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">Lưu</button>
        </div>
      </form>
    </div>
  );
}