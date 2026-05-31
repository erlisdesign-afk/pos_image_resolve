export default function ImageGrid({
  images,
  selectedImages,
  onSelectImage,
  onResizeImage,
  loading
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="text-gray-600 mt-4">Searching images...</p>
        </div>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Search for something to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {images.map((image, idx) => {
        const isSelected = selectedImages.some(img => img.url === image.url);
        return (
          <div
            key={idx}
            className="relative group rounded-lg overflow-hidden bg-gray-200 aspect-square hover:shadow-lg transition"
          >
            <img
              src={image.url}
              alt={`Result ${idx}`}
              className="w-full h-full object-cover"
              onError={(e) => e.target.style.display = 'none'}
            />

            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition flex items-center justify-center gap-2">
              <button
                onClick={() => onSelectImage(image)}
                className={`px-3 py-2 rounded-lg font-semibold transition ${
                  isSelected
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-white hover:bg-gray-100 text-gray-800'
                }`}
              >
                {isSelected ? '✓ Selected' : 'Select'}
              </button>
              <button
                onClick={() => onResizeImage(image)}
                className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition"
              >
                Resize
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
