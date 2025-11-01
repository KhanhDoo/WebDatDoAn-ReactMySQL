import { Plus, Clock } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { MonAn } from '../lib/database.types';

interface DishCardProps {
  dish: MonAn;
  onNavigate: (page: string) => void;
}

export function DishCard({ dish, onNavigate }: DishCardProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = async () => {
    if (!user) {
      onNavigate('login');
      return;
    }
    await addToCart(dish.ma_mon_an, 1);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={dish.url_hinh_anh || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'}
          alt={dish.ten_mon_an}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
        />
        {dish.mon_dac_biet && (
          <span className="absolute top-2 right-2 bg-orange-600 text-white px-2 py-1 rounded-md text-xs font-semibold">
            Đặc biệt
          </span>
        )}
        {!dish.con_hang && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-semibold text-lg">Hết hàng</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">
          {dish.ten_mon_an}
        </h3>

        <p className="text-sm text-gray-600 mb-3 line-clamp-2 h-10">
          {dish.mo_ta}
        </p>

        <div className="flex items-center text-sm text-gray-500 mb-3">
          <Clock className="w-4 h-4 mr-1" />
          <span>{dish.thoi_gian_chuan_bi} phút</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-orange-600">
            {formatPrice(dish.gia_tien)}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={!dish.con_hang}
            className="flex items-center space-x-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>Thêm</span>
          </button>
        </div>
      </div>
    </div>
  );
}
