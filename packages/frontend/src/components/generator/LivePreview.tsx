import React, { useMemo, useState } from 'react';
import type { DesignState } from '../../lib/template';
import { renderTemplateToHtml } from '../../lib/template';
import { Monitor, Tablet, Smartphone, ZoomIn, ZoomOut, Maximize2, Minimize2 } from 'lucide-react';

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

interface LivePreviewProps {
  designState: DesignState | null;
  zoom?: number;
  height?: string;
  onZoomChange?: (zoom: number) => void;
}

const DEVICE_SIZES: Record<DeviceMode, { width: number; label: string; icon: React.ReactNode }> = {
  desktop: { width: 0, label: 'Desktop', icon: <Monitor size={14} /> },
  tablet: { width: 768, label: 'Tablet', icon: <Tablet size={14} /> },
  mobile: { width: 375, label: 'Mobile', icon: <Smartphone size={14} /> },
};

export default function LivePreview({ designState, zoom: externalZoom, height, onZoomChange }: LivePreviewProps) {
  const [internalZoom, setInternalZoom] = useState(0.6);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const zoom = externalZoom ?? internalZoom;

  const previewHtml = useMemo(() => {
    if (!designState) return '';
    try {
      return renderTemplateToHtml(designState);
    } catch {
      return '';
    }
  }, [designState]);

  const pageWidth = designState?.metadata?.width || 595;
  const pageHeight = designState?.metadata?.height || 842;

  const device = DEVICE_SIZES[deviceMode];
  const maxPreviewWidth = device.width > 0 ? device.width : pageWidth * zoom;
  const scaledWidth = device.width > 0 ? Math.min(pageWidth, device.width) * zoom : pageWidth * zoom;
  const scaledHeight = pageHeight * zoom * (device.width > 0 ? Math.min(pageWidth, device.width) / pageWidth : 1);

  const setZoom = (z: number) => {
    setInternalZoom(z);
    onZoomChange?.(z);
  };

  if (!designState) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 text-gray-400">
        <Monitor size={40} className="mb-3 text-gray-300" />
        <p className="text-sm font-medium">No preview available</p>
        <p className="text-xs mt-1">Complete the form to see your design come to life</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
      <div className="flex-shrink-0 flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 bg-gray-100 rounded-lg p-0.5">
          {(Object.entries(DEVICE_SIZES) as [DeviceMode, typeof DEVICE_SIZES[DeviceMode]][]).map(([mode, cfg]) => (
            <button
              key={mode}
              onClick={() => setDeviceMode(mode)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-all ${
                deviceMode === mode
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {cfg.icon}
              <span className="hidden sm:inline">{cfg.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {externalZoom === undefined && (
            <>
              <button
                onClick={() => setZoom(Math.max(0.15, zoom - 0.1))}
                className="w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
              >
                <ZoomOut size={13} />
              </button>
              <span className="text-xs font-medium text-gray-500 w-10 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom(Math.min(3, zoom + 0.1))}
                className="w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
              >
                <ZoomIn size={13} />
              </button>
              <div className="w-px h-4 bg-gray-200 mx-1" />
            </>
          )}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center overflow-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl p-4" style={{ minHeight: height || '400px' }}>
        <div
          className={`relative bg-white rounded-sm overflow-hidden transition-all duration-200 ${
            deviceMode !== 'desktop' ? 'shadow-2xl border border-gray-200' : 'shadow-xl'
          }`}
          style={{
            width: deviceMode === 'desktop' ? `${scaledWidth}px` : `${Math.min(scaledWidth, maxPreviewWidth)}px`,
            minHeight: deviceMode === 'desktop' ? `${scaledHeight}px` : 'auto',
            maxWidth: '100%',
          }}
        >
          {deviceMode === 'mobile' && (
            <div className="flex items-center justify-center py-1.5 bg-gray-100 rounded-t-sm">
              <div className="w-16 h-1.5 bg-gray-300 rounded-full" />
            </div>
          )}
          <iframe
            title="Live Preview"
            srcDoc={previewHtml}
            className="w-full border-0"
            style={{
              height: deviceMode === 'desktop' ? `${scaledHeight}px` : `${Math.min(scaledHeight, pageHeight * 1.5 * zoom)}px`,
              minHeight: '300px',
            }}
            sandbox="allow-same-origin"
          />
          {deviceMode === 'mobile' && (
            <div className="flex items-center justify-center py-1 bg-gray-100 rounded-b-sm">
              <div className="w-7 h-7 rounded-full border-2 border-gray-300" />
            </div>
          )}
        </div>
      </div>

      {deviceMode !== 'desktop' && (
        <div className="flex-shrink-0 flex items-center justify-center gap-4 mt-2">
          {deviceMode === 'mobile' && (
            <>
              <span className="text-[10px] text-gray-400">375px</span>
              <div className="w-px h-3 bg-gray-200" />
              <span className="text-[10px] text-gray-400">Portrait</span>
            </>
          )}
          {deviceMode === 'tablet' && (
            <>
              <span className="text-[10px] text-gray-400">768px</span>
              <div className="w-px h-3 bg-gray-200" />
              <span className="text-[10px] text-gray-400">Responsive</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
