import { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';


interface CartPageProps {
  onNavigate: (page: string) => void;
}

export function CartPage({ onNavigate }: CartPageProps) {
  const { cartItems, updateCartItem, removeFromCart, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.dia_chi || '');
  const [deliveryPhone, setDeliveryPhone] = useState(user?.so_dien_thoai || '');
  const [notes, setNotes] = useState('');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const handleCheckout = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }

    if (!deliveryAddress || !deliveryPhone) {
      alert('Vui lòng nhập đầy đủ thông tin giao hàng');
      return;
    }

    setLoading(true);

    try {
      const response = await api.createOrder({
        dia_chi_giao_hang: deliveryAddress,
        so_dien_thoai_giao_hang: deliveryPhone,
        ghi_chu: notes,
        items: cartItems.map(item => ({
          ma_mon_an: item.ma_mon_an,
          so_luong: item.so_luong,
          ghi_chu: '',
        })),
      });
      if (response.error) throw response.error;
        await clearCart();
        alert('Đặt hàng thành công!');
        onNavigate('orders');
      } catch (error) {
        console.error('Error creating order:', error);
        alert('Đã xảy ra lỗi khi đặt hàng');
      } finally {
        setLoading(false);
      }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Giỏ hàng trống
          </h2>
          <p className="text-gray-500 mb-6">Hãy thêm món ăn vào giỏ hàng của bạn</p>
          <button
            onClick={() => onNavigate('home')}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            Đặt món ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Giỏ hàng của bạn</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          {cartItems.map(item => (
            <div key={item.ma_gio_hang} className="flex items-center space-x-4 py-4 border-b last:border-b-0">
              <img
                src={item.url_hinh_anh || ''}
                alt={item.ten_mon_an}
                className="w-20 h-20 object-cover rounded-lg"
              />

              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{item.ten_mon_an}</h3>
                <p className="text-orange-600 font-semibold">
                  {formatPrice(item.gia_mon_an)}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => updateCartItem(item.ma_mon_an, item.so_luong - 1)}
                  className="p-1 rounded-md hover:bg-gray-100"
                >
                  <Minus className="w-5 h-5 text-gray-600" />
                </button>
                <span className="w-8 text-center font-semibold">{item.so_luong}</span>
                <button
                  onClick={() => updateCartItem(item.ma_mon_an, item.so_luong + 1)}
                  className="p-1 rounded-md hover:bg-gray-100"
                >
                  <Plus className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="text-right">
                <p className="font-semibold text-gray-800">
                  {formatPrice(item.gia_mon_an * item.so_luong)}
                </p>
                <button
                  onClick={() => removeFromCart(item.ma_mon_an)}
                  className="text-red-500 hover:text-red-700 text-sm mt-1"
                >
                  <Trash2 className="w-4 h-4 inline mr-1" />
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center text-xl font-bold mb-4">
            <span>Tổng cộng:</span>
            <span className="text-orange-600">{formatPrice(totalAmount)}</span>
          </div>

          {!showCheckout ? (
            <button
              onClick={() => setShowCheckout(true)}
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
            >
              Tiến hành đặt hàng
            </button>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa chỉ giao hàng *
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Nhập địa chỉ giao hàng"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Ghi chú cho đơn hàng (không bắt buộc)"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCheckout(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="flex-1 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
