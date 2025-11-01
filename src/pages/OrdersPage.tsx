import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { DonHang } from '../lib/database.types';

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<DonHang[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const res = await fetch(`api/don_hang?ma_nguoi_dung=${user.ma_nguoi_dung}`);
      const orders = await res.json();
      setOrders(orders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'cho_xac_nhan':
        return {
          label: 'Chờ xác nhận',
          icon: Clock,
          color: 'text-yellow-600 bg-yellow-50',
        };
      case 'da_xac_nhan':
        return {
          label: 'Đã xác nhận',
          icon: CheckCircle,
          color: 'text-blue-600 bg-blue-50',
        };
      case 'dang_chuan_bi':
        return {
          label: 'Đang chuẩn bị',
          icon: Package,
          color: 'text-orange-600 bg-orange-50',
        };
      case 'dang_giao_hang':
        return {
          label: 'Đang giao hàng',
          icon: Truck,
          color: 'text-indigo-600 bg-indigo-50',
        };
      case 'hoan_thanh':
        return {
          label: 'Hoàn thành',
          icon: CheckCircle,
          color: 'text-green-600 bg-green-50',
        };
      case 'da_huy':
        return {
          label: 'Đã hủy',
          icon: XCircle,
          color: 'text-red-600 bg-red-50',
        };
      default:
        return {
          label: status,
          icon: Clock,
          color: 'text-gray-600 bg-gray-50',
        };
    }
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Đơn hàng của tôi</h1>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Bạn chưa có đơn hàng nào</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => {
              const statusConfig = getStatusConfig(order.trang_thai);
              const StatusIcon = statusConfig.icon;

              return (
                <div key={order.ma_don_hang} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b">
                    <div>
                      <p className="text-sm text-gray-600">Mã đơn hàng</p>
                      <p className="font-mono text-sm font-semibold text-gray-800">
                        {order.ma_don_hang.slice(0, 8).toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Ngày đặt</p>
                      <p className="text-sm font-semibold text-gray-800">
                        {formatDate(order.thoi_gian_tao)}
                      </p>
                    </div>
                    <div className={`px-4 py-2 rounded-full flex items-center space-x-2 ${statusConfig.color}`}>
                      <StatusIcon className="w-5 h-5" />
                      <span className="font-semibold">{statusConfig.label}</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-3 mb-4">
                      {order.chi_tiet_don_hang.map(item => (
                        <div key={item.ma_chi_tiet} className="flex items-center space-x-4">
                          <img
                            src={item.mon_an?.url_hinh_anh || ''}
                            alt={item.mon_an?.ten_mon_an}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800">{item.mon_an?.ten_mon_an}</p>
                            <p className="text-sm text-gray-600">
                              {formatPrice(item.don_gia)} x {item.so_luong}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-800">
                            {formatPrice(item.thanh_tien)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Địa chỉ giao hàng</p>
                          <p className="text-gray-800">{order.dia_chi_giao_hang}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Số điện thoại</p>
                          <p className="text-gray-800">{order.so_dien_thoai_giao_hang}</p>
                        </div>
                      </div>

                      {order.ghi_chu && (
                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-1">Ghi chú</p>
                          <p className="text-gray-800">{order.ghi_chu}</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-4 border-t">
                        <span className="text-lg font-semibold text-gray-700">Tổng cộng:</span>
                        <span className="text-2xl font-bold text-orange-600">
                          {formatPrice(order.tong_tien)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
