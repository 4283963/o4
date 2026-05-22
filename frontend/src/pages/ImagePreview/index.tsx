import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, ZoomIn, ZoomOut, Download } from 'lucide-react';

export default function ImagePreview() {
  const { url } = useParams<{ url: string }>();
  const navigate = useNavigate();

  const [scale, setScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!url) {
      navigate(-1);
    }
  }, [url, navigate]);

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.5, 0.5));
  };

  const handleReset = () => {
    setScale(1);
  };

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = decodeURIComponent(url);
    link.download = `evidence-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const decodedUrl = url ? decodeURIComponent(url) : '';

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-black/50 backdrop-blur">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 text-white/80 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <h1 className="text-white font-medium">图片预览</h1>
        <button
          onClick={handleDownload}
          className="p-2 -mr-2 text-white/80 hover:text-white transition-colors"
        >
          <Download className="w-6 h-6" />
        </button>
      </div>

      <div
        className="flex-1 flex items-center justify-center overflow-auto p-4"
        onClick={handleReset}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}
        <img
          src={decodedUrl}
          alt="Preview"
          className="max-w-full max-h-full object-contain transition-transform duration-200 select-none"
          style={{ transform: `scale(${scale})` }}
          onLoad={() => setIsLoading(false)}
          onClick={(e) => e.stopPropagation()}
          draggable={false}
        />
      </div>

      <div className="flex items-center justify-center gap-4 px-4 py-4 bg-black/50 backdrop-blur">
        <button
          onClick={handleZoomOut}
          disabled={scale <= 0.5}
          className="p-3 bg-white/10 rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <div className="w-20 text-center">
          <span className="text-white text-sm font-medium">
            {Math.round(scale * 100)}%
          </span>
        </div>
        <button
          onClick={handleZoomIn}
          disabled={scale >= 3}
          className="p-3 bg-white/10 rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
