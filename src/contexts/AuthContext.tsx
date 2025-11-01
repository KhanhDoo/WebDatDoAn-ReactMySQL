import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, ApiResponse, NguoiDung } from '../lib/api';
import { VAI_TRO } from '../lib/constants';

export interface nguoi_dung extends NguoiDung {
  vai_tro: string; // Nếu BE trả vai_tro là string thì vẫn để string. Nếu muốn chặt chẽ, enum hoá giống VaiTro
}

export interface AuthContextType {
  user: nguoi_dung | null;
  loading: boolean;
  signUp: (email: string, password: string, ho_ten: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<nguoi_dung | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const token = api.getToken();
      if (!token) { setLoading(false); return; }
      const response: ApiResponse<{ user: nguoi_dung }> = await api.getCurrentUser();
      if (response.data?.user) setUser(response.data.user);
      else { api.clearToken(); setUser(null); }
    } catch {
      api.clearToken(); setUser(null);
    } finally { setLoading(false); }
  };

  const signUp = async (email: string, password: string, ho_ten: string) => {
    try {
      const response: ApiResponse<{ user: nguoi_dung }> = await api.signUp(email, password, ho_ten);
      if (response.data?.user) setUser(response.data.user);
      return { error: response.error ? new Error(response.error) : null };
    } catch (err) {
      return { error: err as Error || null };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response: ApiResponse<{ user: nguoi_dung }> = await api.signIn(email, password);
      if (response.data?.user) setUser(response.data.user);
      return { error: response.error ? new Error(response.error) : null };
    } catch (err) {
      return { error: err as Error || null };
    }
  };

  const signOut = async () => {
    await api.signOut();
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    isAdmin: user?.vai_tro === VAI_TRO.QUAN_TRI,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
