import { useRef, useState } from 'react';
import { Camera, Image, Loader } from 'lucide-react';
import { compressImage } from '@/utils';
import { cn } from '@/lib/utils';

interface UploaderProps {
  onUpload: (file: File) => Promise<void> | void;
  disabled?: boolean;
  className?: string;
}

export default function Uploader({
  onUpload,
  disabled = false,
  className,
}: UploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const compressedFile = await compressImage(file);
      await onUpload(compressedFile);
    } finally {
      setIsUploading(false);
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const handleClick = () => {
    if (disabled || isUploading) return;
    fileInputRef.current?.click();
  };

  const handleCameraClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || isUploading) return;
    cameraInputRef.current?.click();
  };

  return (
    <div
      className={cn(
        'relative',
        className
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      <div
        onClick={handleClick}
        className={cn(
          'border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all',
          disabled || isUploading
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
            : 'border-primary/30 bg-primary/5 hover:border-primary hover:bg-primary/10'
        )}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-gray-500">上传中...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-3">
              <button
                onClick={handleCameraClick}
                className="p-3 bg-primary/10 rounded-full hover:bg-primary/20 transition-colors"
              >
                <Camera className="w-6 h-6 text-primary" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick();
                }}
                className="p-3 bg-primary/10 rounded-full hover:bg-primary/20 transition-colors"
              >
                <Image className="w-6 h-6 text-primary" />
              </button>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                拍照或选择图片
              </p>
              <p className="text-xs text-gray-400 mt-1">
                支持 JPG、PNG 格式，自动压缩
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
