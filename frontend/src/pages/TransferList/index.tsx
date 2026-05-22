import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Car,
  Filter,
  Loader,
  RefreshCw,
} from 'lucide-react';
import NavBar from '@/components/NavBar';
import { getTransfers } from '@/api/transfer';
import { Transfer, TransferStatus } from '@/types';
import {
  getStatusText,
  getStatusColor,
  getStatusTextColor,
  getCurrentStep,
} from '@/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

const statusTabs: { value: TransferStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

export default function TransferList() {
  const navigate = useNavigate();
  const { token } = useAuthStore();

  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [status, setStatus] = useState<TransferStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
  }, [token, navigate]);

  const fetchTransfers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getTransfers(status, keyword);
      setTransfers(response.data.data.items);
      setTotal(response.data.data.total);
    } catch {
      console.error('获取过户单列表失败');
    } finally {
      setIsLoading(false);
    }
  }, [status, keyword]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await getTransfers(status, keyword);
      setTransfers(response.data.data.items);
      setTotal(response.data.data.total);
    } catch {
      console.error('刷新失败');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransfers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchTransfers]);

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar
        title="过户单列表"
        showLogout={true}
      />

      <div className="pt-12 pb-24">
        <div className="bg-white sticky top-12 z-40 shadow-sm">
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索车牌号、买卖方姓名"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm"
              />
            </div>
          </div>

          <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatus(tab.value)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                  status === tab.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              共 {total} 条记录
            </p>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
            >
              <RefreshCw
                className={cn(
                  'w-5 h-5',
                  isRefreshing && 'animate-spin'
                )}
              />
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader className="w-10 h-10 text-blue-500 animate-spin mb-4" />
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : transfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Car className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500">暂无过户单</p>
              <button
                onClick={() => navigate('/transfers/create')}
                className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium"
              >
                创建第一笔
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {transfers.map((transfer) => {
                const currentStep = getCurrentStep(transfer.steps.length, transfer.steps);
                return (
                  <div
                    key={transfer.id}
                    onClick={() =>
                      navigate(`/transfers/${transfer.id}`)
                    }
                    className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-gray-900">
                            {transfer.vehicle_plate}
                          </span>
                          <span
                            className={cn(
                              'text-xs px-2 py-0.5 rounded-full text-white',
                              getStatusColor(transfer.status)
                            )}
                          >
                            {getStatusText(transfer.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {transfer.template_name}
                        </p>
                      </div>
                      <Car className="w-8 h-8 text-blue-500/20" />
                    </div>

                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-500">办理进度</span>
                        <span
                          className={cn(
                            'font-medium',
                            getStatusTextColor(transfer.status)
                          )}
                        >
                          {currentStep}/{transfer.steps.length} 步 · {transfer.progress}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            transfer.status === 'completed'
                              ? 'bg-green-500'
                              : transfer.status === 'in_progress'
                              ? 'bg-orange-500'
                              : 'bg-gray-400'
                          )}
                          style={{
                            width: `${transfer.progress}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>
                        卖方：{transfer.owner_name} → 买方：
                        {transfer.buyer_name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => navigate('/transfers/create')}
          className="w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg shadow-blue-500/40 flex items-center justify-center hover:bg-blue-600 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
