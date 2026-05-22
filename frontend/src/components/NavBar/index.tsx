import { ArrowLeft, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

interface NavBarProps {
  title: string;
  showBack?: boolean;
  showLogout?: boolean;
  className?: string;
}

export default function NavBar({
  title,
  showBack = false,
  showLogout = false,
  className,
}: NavBarProps) {
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleBack = () => {
    navigate(-1);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 z-50 bg-blue-500 text-white h-12 flex items-center justify-between px-4 shadow-md',
        className
      )}
    >
      <div className="w-10">
        {showBack && (
          <button
            onClick={handleBack}
            className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
        )}
      </div>
      <h1 className="text-base font-semibold truncate px-2">{title}</h1>
      <div className="w-10 flex justify-end">
        {showLogout && (
          <button
            onClick={handleLogout}
            className="p-2 -mr-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <LogOut size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
