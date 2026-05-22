import { useState } from 'react';
import {
  CheckCircle,
  Clock,
  Loader,
  ChevronDown,
  ChevronUp,
  Upload,
  Trash2,
  Eye,
  Play,
} from 'lucide-react';
import { TransferStep, Evidence } from '@/types';
import {
  getStatusText,
  getStatusTextColor,
  formatDate,
} from '@/utils';
import { cn } from '@/lib/utils';
import Uploader from '@/components/Uploader';

interface TimelineProps {
  steps: TransferStep[];
  transferId: number;
  onUpdateStatus: (
    stepId: number,
    status: TransferStep['status']
  ) => void;
  onUploadEvidence: (stepId: number, file: File) => void;
  onDeleteEvidence: (stepId: number, evidenceId: number) => void;
  onPreviewImage: (url: string) => void;
  isUpdating: boolean;
}

export default function Timeline({
  steps,
  onUpdateStatus,
  onUploadEvidence,
  onDeleteEvidence,
  onPreviewImage,
  isUpdating,
}: TimelineProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const sortedSteps = [...steps].sort((a, b) => a.sort_order - b.sort_order);

  const toggleExpand = (stepId: number) => {
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  const getStepIcon = (status: TransferStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress':
        return <Loader className="w-5 h-5 text-orange-500 animate-spin" />;
      case 'pending':
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="relative">
      {sortedSteps.map((step, index) => {
        const isLast = index === sortedSteps.length - 1;
        const isExpanded = expandedStep === step.id;
        const requiresEvidence = step.requires_evidence === 1;

        return (
          <div key={step.id} className="relative">
            {!isLast && (
              <div
                className={cn(
                  'absolute left-5 top-10 bottom-0 w-0.5',
                  step.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'
                )}
              />
            )}

            <div className="relative flex gap-4 pb-6">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center z-10">
                {getStepIcon(step.status)}
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className="bg-white rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => toggleExpand(step.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          第{step.sort_order}步 · {step.name}
                        </span>
                        <span
                          className={cn(
                            'text-xs px-2 py-0.5 rounded-full',
                            getStatusTextColor(step.status),
                            step.status === 'completed' &&
                              'bg-green-50',
                            step.status === 'in_progress' &&
                              'bg-orange-50',
                            step.status === 'pending' && 'bg-gray-100',
                            step.status === 'skipped' && 'bg-gray-100'
                          )}
                        >
                          {getStatusText(step.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {step.description}
                      </p>
                      {step.completed_at && (
                        <p className="text-xs text-gray-400 mt-2">
                          完成于 {formatDate(step.completed_at)}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      {requiresEvidence && step.status !== 'completed' && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            上传凭证 {requiresEvidence && <span className="text-red-500">*</span>}
                          </p>
                          <Uploader
                            onUpload={(file) =>
                              onUploadEvidence(step.id, file)
                            }
                            disabled={isUpdating}
                          />
                        </div>
                      )}

                      {step.evidences.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            已上传凭证 ({step.evidences.length})
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {step.evidences.map((evidence: Evidence) => (
                              <div
                                key={evidence.id}
                                className="relative group"
                              >
                                <img
                                  src={`http://localhost:3001${evidence.thumbnail_path}`}
                                  alt={evidence.file_name}
                                  className="w-full h-20 object-cover rounded-lg cursor-pointer"
                                  onClick={() => onPreviewImage(evidence.file_path)}
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onPreviewImage(evidence.file_path);
                                    }}
                                    className="p-1.5 bg-white rounded-full"
                                  >
                                    <Eye className="w-4 h-4 text-gray-700" />
                                  </button>
                                  {step.status !== 'completed' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteEvidence(
                                          step.id,
                                          evidence.id
                                        );
                                      }}
                                      className="p-1.5 bg-red-500 rounded-full"
                                    >
                                      <Trash2 className="w-4 h-4 text-white" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {step.status !== 'completed' && (
                        <div className="flex gap-2">
                          {step.status !== 'in_progress' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateStatus(step.id, 'in_progress');
                              }}
                              disabled={isUpdating}
                              className={cn(
                                'flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                                isUpdating
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-orange-50 text-orange-500 hover:bg-orange-100'
                              )}
                            >
                              <Play className="w-4 h-4" />
                              开始办理
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateStatus(step.id, 'completed');
                            }}
                            disabled={
                              isUpdating ||
                              (requiresEvidence &&
                                step.evidences.length === 0)
                            }
                            className={cn(
                              'flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                              isUpdating ||
                              (requiresEvidence &&
                                step.evidences.length === 0)
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                            )}
                          >
                            <CheckCircle className="w-4 h-4" />
                            完成
                          </button>
                        </div>
                      )}

                      {requiresEvidence &&
                        step.evidences.length === 0 &&
                        step.status !== 'completed' && (
                          <p className="text-xs text-orange-500 mt-2 flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            完成此步骤需要先上传凭证
                          </p>
                        )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
