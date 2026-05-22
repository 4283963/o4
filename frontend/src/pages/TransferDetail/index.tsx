import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Car,
  User,
  Loader,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import NavBar from '@/components/NavBar';
import Timeline from '@/components/Timeline';
import {
  getTransfer,
  updateStepStatus,
  uploadEvidence,
  deleteEvidence,
} from '@/api/transfer';
import { Transfer, TransferStep } from '@/types';
import {
  getStatusText,
  getStatusColor,
  getStatusTextColor,
  formatDate,
  compressImage,
} from '@/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

export default function TransferDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuthStore();

  const [transfer, setTransfer] = useState<Transfer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
  }, [token, navigate]);

  const fetchTransfer = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const response = await getTransfer(parseInt(id));
      setTransfer(response.data.data);
    } catch {
      console.error('获取过户单详情失败');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTransfer();
  }, [fetchTransfer]);

  const handleUpdateStatus = async (
    stepId: number,
    status: TransferStep['status']
  ) => {
    if (!id) return;
    setIsUpdating(true);
    try {
      await updateStepStatus(parseInt(id), stepId, { status });
      await fetchTransfer();
    } catch {
      console.error('更新状态失败');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUploadEvidence = async (stepId: number, file: File) => {
    if (!id) return;
    setIsUpdating(true);
    try {
      const compressedFile = await compressImage(file);
      await uploadEvidence(parseInt(id), stepId, compressedFile);
      await fetchTransfer();
    } catch {
      console.error('上传凭证失败');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteEvidence = async (
    stepId: number,
    evidenceId: number
  ) => {
    if (!id) return;
    setIsUpdating(true);
    try {
      await deleteEvidence(parseInt(id), stepId, evidenceId);
      await fetchTransfer();
    } catch {
      console.error('删除凭证失败');
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePreviewImage = (url: string) => {
    setPreviewImage(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!transfer) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavBar title="过户单详情" showBack={true} />
        <div className="pt-12 p-4 text-center">
          <p className="text-gray-500">过户单不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar title="过户单详情" showBack={true} />

      <div className="pt-12 pb-8">
        <div className="bg-white">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Car className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {transfer.vehicle_plate}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {transfer.template_name}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-sm font-medium text-white',
                  getStatusColor(transfer.status)
                )}
              >
                {getStatusText(transfer.status)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <User className="w-4 h-4" />
              <span>{transfer.owner_name}</span>
              <ArrowRight className="w-4 h-4 text-gray-300" />
              <span>{transfer.buyer_name}</span>
            </div>

            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-500">总体进度</span>
                <span
                  className={cn(
                    'font-semibold',
                    getStatusTextColor(transfer.status)
                  )}
                >
                  {transfer.progress}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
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
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>
                  已完成 {transfer.steps.filter(s => s.status === 'completed').length}/
                  {transfer.steps.length} 步
                </span>
                <span>创建于 {formatDate(transfer.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
            <h3 className="font-semibold text-gray-900">办理步骤</h3>
            <button
              onClick={fetchTransfer}
              className="p-1.5 text-gray-400 hover:text-blue-500 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4">
          <Timeline
            steps={transfer.steps}
            transferId={transfer.id}
            onUpdateStatus={handleUpdateStatus}
            onUploadEvidence={handleUploadEvidence}
            onDeleteEvidence={handleDeleteEvidence}
            onPreviewImage={handlePreviewImage}
            isUpdating={isUpdating}
          />
        </div>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={`http://localhost:3001${previewImage}`}
            alt="Preview"
            className="max-w-full max-h-full object-contain"
          />
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white text-sm"
          >
            点击关闭
          </button>
        </div>
      )}
    </div>
  );
}
