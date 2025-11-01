import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { api } from '../lib/api';
import { DishCard } from '../components/DishCard';
import { DanhMuc, MonAn } from '../lib/database.types';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [dishes, setDishes] = useState<MonAn[]>([]);
  const [filteredDishes, setFilteredDishes] = useState<MonAn[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterDishes();
  }, [dishes, selectedCategory, searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [categoriesResponse, dishesResponse] = await Promise.all([
        api.getCategories({ dang_hoat_dong: true }),
        api.getDishes({ con_hang: true, mon_dac_biet: true })
      ]);

      if (categoriesResponse.data) {
        setCategories(categoriesResponse.data);
      }
      
      if (dishesResponse.data) {
        setDishes(dishesResponse.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDishes = () => {
    let filtered = dishes;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(dish => dish.ma_danh_muc === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        dish =>
          dish.ten_mon_an.toLowerCase().includes(query) ||
          dish.mo_ta?.toLowerCase().includes(query)
      );
    }

    setFilteredDishes(filtered);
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
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Đặt món ăn ngon, giao tận nơi
          </h1>
          <p className="text-xl text-orange-50 mb-8">
            Hàng trăm món ăn đa dạng, chất lượng cao, giao hàng nhanh chóng
          </p>

          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center space-x-2 mb-6">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-semibold text-gray-700">Danh mục:</span>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCategory === 'all'
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Tất cả
          </button>
          {categories.map(category => (
            <button
              key={category.ma_danh_muc}
              onClick={() => setSelectedCategory(category.ma_danh_muc)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedCategory === category.ma_danh_muc
                  ? 'bg-orange-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category.ten_danh_muc}
            </button>
          ))}
        </div>

        {filteredDishes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Không tìm thấy món ăn nào</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-gray-600">
              Tìm thấy {filteredDishes.length} món ăn
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDishes.map(dish => (
                <DishCard key={dish.ma_mon_an} dish={dish} onNavigate={onNavigate} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
