import imageCompression from 'browser-image-compression';

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '待办理',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
    skipped: '已跳过',
  };
  return statusMap[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: 'bg-gray-400',
    in_progress: 'bg-orange-500',
    completed: 'bg-green-500',
    cancelled: 'bg-red-500',
    skipped: 'bg-gray-300',
  };
  return colorMap[status] || 'bg-gray-500';
};

export const getStatusTextColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    pending: 'text-gray-500',
    in_progress: 'text-orange-500',
    completed: 'text-green-600',
    cancelled: 'text-red-500',
    skipped: 'text-gray-400',
  };
  return colorMap[status] || 'text-gray-500';
};

export const getCurrentStep = (totalSteps: number, steps: { status: string; sort_order: number }[]): number => {
  let current = 1;
  const sorted = [...steps].sort((a, b) => a.sort_order - b.sort_order);
  for (const step of sorted) {
    if (step.status === 'completed') {
      current = Math.min(totalSteps, step.sort_order + 1);
    } else if (step.status === 'in_progress') {
      current = step.sort_order;
      break;
    }
  }
  return Math.min(current, totalSteps);
};

export const compressImage = async (file: File): Promise<File> => {
  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
  };

  try {
    return await imageCompression(file, options);
  } catch {
    return file;
  }
};

export const validatePhone = (phone: string): boolean => {
  return /^1[3-9]\d{9}$/.test(phone);
};

export const validatePlateNumber = (plate: string): boolean => {
  return /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-Z][A-Z0-9]{4,5}[A-Z0-9挂学警港澳]?$/.test(
    plate
  );
};
