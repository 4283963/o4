import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  User,
  FileText,
  Loader,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
} from 'lucide-react';
import NavBar from '@/components/NavBar';
import { getTemplates, createTransfer } from '@/api/transfer';
import { TransferTemplate, CreateTransferRequest } from '@/types';
import { validatePlateNumber } from '@/utils';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

export default function TransferCreate() {
  const navigate = useNavigate();
  const { token } = useAuthStore();

  const [templates, setTemplates] = useState<TransferTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedTemplate, setExpandedTemplateId] = useState<number | null>(null);

  const [formData, setFormData] = useState<CreateTransferRequest>({
    template_id: 0,
    vehicle_plate: '',
    owner_name: '',
    buyer_name: '',
    buyer_id_card: '',
    remark: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchTemplates();
  }, [token, navigate]);

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const response = await getTemplates();
      const templateList = response.data.data;
      setTemplates(templateList);
      if (templateList.length > 0) {
        setSelectedTemplateId(templateList[0].id);
        setFormData((prev) => ({
          ...prev,
          template_id: templateList[0].id,
        }));
      }
    } catch {
      console.error('获取模板失败');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validatePlateNumber(formData.vehicle_plate)) {
      newErrors.vehicle_plate = '请输入正确的车牌号';
    }
    if (!formData.owner_name.trim()) {
      newErrors.owner_name = '请输入原车主姓名';
    }
    if (!formData.buyer_name.trim()) {
      newErrors.buyer_name = '请输入买方姓名';
    }
    if (!formData.buyer_id_card.trim()) {
      newErrors.buyer_id_card = '请输入买方身份证号';
    }
    if (!formData.template_id) {
      newErrors.template_id = '请选择过户类型';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await createTransfer(formData);
      navigate(`/transfers/${response.data.data.id}`);
    } catch {
      console.error('创建过户单失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CreateTransferRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSelectTemplate = (templateId: number) => {
    setSelectedTemplateId(templateId);
    setFormData((prev) => ({ ...prev, template_id: templateId }));
    if (errors.template_id) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.template_id;
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar title="创建过户单" showBack={true} />

      <form onSubmit={handleSubmit} className="pt-12 pb-24">
        <div className="p-4 space-y-4">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-900">选择过户类型</h3>
            </div>
            <div className="space-y-2">
              {templates.map((template) => (
                <div key={template.id} className="overflow-hidden rounded-lg border">
                  <div
                    className={cn(
                      'p-3 flex items-center justify-between cursor-pointer transition-colors',
                      selectedTemplateId === template.id
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-white hover:bg-gray-50'
                    )}
                    onClick={() => handleSelectTemplate(template.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                          selectedTemplateId === template.id
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        )}
                      >
                        {selectedTemplateId === template.id && (
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{template.name}</p>
                        <p className="text-xs text-gray-500">{template.description}</p>
                      </div>
                    </div>
                    <ChevronRight
                      className={cn(
                        'w-5 h-5 text-gray-400 transition-transform',
                        expandedTemplate === template.id && 'rotate-90'
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedTemplateId(
                          expandedTemplate === template.id ? null : template.id
                        );
                      }}
                    />
                  </div>
                  {expandedTemplate === template.id && (
                    <div className="px-3 pb-3 border-t bg-gray-50">
                      <p className="text-sm font-medium text-gray-700 mt-3 mb-2">
                        包含 {template.steps.length} 个步骤：
                      </p>
                      <div className="space-y-1">
                        {template.steps
                          .sort((a, b) => a.sort_order - b.sort_order)
                          .map((step) => (
                            <div
                              key={step.id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <span className="w-5 h-5 rounded-full bg-gray-200 text-xs flex items-center justify-center text-gray-600">
                                {step.sort_order}
                              </span>
                              <span className="text-gray-700">{step.name}</span>
                              {step.requires_evidence === 1 && (
                                <span className="text-xs text-red-500">*需凭证</span>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {errors.template_id && (
              <p className="text-red-500 text-sm mt-2">{errors.template_id}</p>
            )}
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Car className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-900">车辆信息</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  车牌号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.vehicle_plate}
                  onChange={(e) =>
                    handleInputChange('vehicle_plate', e.target.value.toUpperCase())
                  }
                  placeholder="例如：京A12345"
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                    errors.vehicle_plate
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  )}
                  maxLength={10}
                />
                {errors.vehicle_plate && (
                  <p className="text-red-500 text-sm mt-1">{errors.vehicle_plate}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-900">买卖双方信息</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  原车主姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.owner_name}
                  onChange={(e) => handleInputChange('owner_name', e.target.value)}
                  placeholder="请输入原车主姓名"
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                    errors.owner_name
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  )}
                />
                {errors.owner_name && (
                  <p className="text-red-500 text-sm mt-1">{errors.owner_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  买方姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.buyer_name}
                  onChange={(e) => handleInputChange('buyer_name', e.target.value)}
                  placeholder="请输入买方姓名"
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                    errors.buyer_name
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  )}
                />
                {errors.buyer_name && (
                  <p className="text-red-500 text-sm mt-1">{errors.buyer_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  买方身份证号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.buyer_id_card}
                  onChange={(e) => handleInputChange('buyer_id_card', e.target.value)}
                  placeholder="请输入买方身份证号"
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                    errors.buyer_id_card
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  )}
                />
                {errors.buyer_id_card && (
                  <p className="text-red-500 text-sm mt-1">{errors.buyer_id_card}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardList className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-gray-900">备注</h3>
            </div>
            <textarea
              value={formData.remark}
              onChange={(e) => handleInputChange('remark', e.target.value)}
              placeholder="选填，请输入备注信息"
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
            />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 active:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                创建中...
              </>
            ) : (
              '创建过户单'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
