import { useState } from 'react';

const PRESETS = [
  { name: 'Small', width: 400, height: 300 },
  { name: 'Medium', width: 800, height: 600 },
  { name: 'Large', width: 1200, height: 900 },
  { name: 'Instagram', width: 1080, height: 1080 },
  { name: '16:9', width: 1920, height: 1080 },
];

export default function ResizeModal({ onClose, onDownload, isBatch }) {
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [maintainRatio, setMaintainRatio] = useState(false);

  const handleWidthChange = (e) => {
    const newWidth = parseInt(e.target.value) || 0;
    setWidth(newWidth);
    if (maintainRatio) {
      setHeight(Math.round(newWidth * 0.75));
    }
  };

  const handleHeightChange = (e) => {
    const newHeight = parseInt(e.target.value) || 0;
    setHeight(newHeight);
    if (maintainRatio) {
      setWidth(Math.round(newHeight * 1.33));
    }
  };

  const applyPreset = (preset) => {
    setWidth(preset.width);
    setHeight(preset.height);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {isBatch ? 'Resize & Download All' : 'Resize Image'}
        </h2>

        <div className="mb-6">
          <label className="flex items-center gap-3 mb-4">
            <input
              type="checkbox"
              checked={maintainRatio}
              onChange={(e) => setMaintainRatio(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
            <span className="text-gray-700">Maintain aspect ratio</span>
          </label>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Width (px)
              </label>
              <input
                type="number"
                value={width}
                onChange={handleWidthChange}
                min="100"
                max="4000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Height (px)
              </label>
              <input
                type="number"
                value={height}
                onChange={handleHeightChange}
                min="100"
                max="4000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="text-sm text-gray-600">
              Result: {width}x{height} px
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Presets</h3>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map(preset => (
              <button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-800 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => onDownload(width, height)}
            className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition"
          >
            Download {isBatch ? '📦' : '⬇️'}
          </button>
        </div>
      </div>
    </div>
  );
}
