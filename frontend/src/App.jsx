import { useState } from 'react';
import axios from 'axios';
import Papa from 'papaparse';
import SearchForm from './components/SearchForm';
import ImageGrid from './components/ImageGrid';
import ResizeModal from './components/ResizeModal';
import CSVUpload from './components/CSVUpload';

export default function App() {
  const [images, setImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [resizeModal, setResizeModal] = useState({ show: false, image: null });
  const [csvData, setCsvData] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [csvSearchMode, setCsvSearchMode] = useState(false);
  const [csvResults, setCsvResults] = useState({});
  const [csvLoading, setCsvLoading] = useState(false);

  const searchImages = async (query) => {
    if (!query.trim()) {
      setError('Please enter a search term');
      return;
    }

    setLoading(true);
    setError('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedImages([]);

    try {
      const response = await axios.post('/api/search-images', { query, count: 12 });

      if (response.data.images.length === 0) {
        // No results, get suggestions
        const suggestResponse = await axios.post('/api/suggest-terms', { query });
        setSuggestions(suggestResponse.data.suggestions);
        setShowSuggestions(true);
        setError(`No images found for "${query}". Try one of the suggestions below:`);
        setImages([]);
      } else {
        setImages(response.data.images);
        setSearchQuery(query);
      }
    } catch (err) {
      setError('Error searching images: ' + err.message);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCSVUpload = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setCsvData(results.data);
        setSelectedColumn(null);
        setCsvResults({});
        setCsvSearchMode(true);
      },
      error: (error) => {
        setError('Error parsing CSV: ' + error.message);
      }
    });
  };

  const searchCSVColumn = async () => {
    if (!selectedColumn || csvData.length === 0) {
      setError('Please select a column');
      return;
    }

    setCsvLoading(true);
    setError('');
    const results = {};

    for (const row of csvData) {
      const term = row[selectedColumn];
      if (term) {
        try {
          const response = await axios.post('/api/search-images', {
            query: term,
            count: 6
          });
          results[term] = response.data.images;
        } catch (err) {
          results[term] = [];
        }
      }
    }

    setCsvResults(results);
    setCsvLoading(false);
  };

  const toggleImageSelection = (image) => {
    setSelectedImages(prev => {
      const isSelected = prev.some(img => img.url === image.url);
      if (isSelected) {
        return prev.filter(img => img.url !== image.url);
      } else {
        return [...prev, image];
      }
    });
  };

  const openResizeModal = (image) => {
    setResizeModal({ show: true, image });
  };

  const downloadResizedImage = async (width, height) => {
    if (!resizeModal.image) return;

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/jpeg', 0.95);
        link.download = `image-${width}x${height}-${Date.now()}.jpg`;
        link.click();
      };
      img.src = resizeModal.image.url;
    } catch (err) {
      setError('Error downloading image: ' + err.message);
    }

    setResizeModal({ show: false, image: null });
  };

  const downloadAllSelected = async (width, height) => {
    for (const image of selectedImages) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const link = document.createElement('a');
          link.href = canvas.toDataURL('image/jpeg', 0.95);
          link.download = `image-${width}x${height}-${Date.now()}.jpg`;
          link.click();
        };
        img.src = image.url;
      } catch (err) {
        console.error('Error downloading image:', err);
      }
    }
    setSelectedImages([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Image Search Tool</h1>
        <p className="text-gray-600 mb-8">Search, select, and resize images from the internet</p>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <SearchForm onSearch={searchImages} loading={loading} />
            <div className="mt-6 p-4 bg-white rounded-lg shadow">
              <h3 className="font-bold text-gray-800 mb-4">Or use CSV</h3>
              <CSVUpload
                onUpload={handleCSVUpload}
                csvData={csvData}
                selectedColumn={selectedColumn}
                onColumnSelect={setSelectedColumn}
                onSearch={searchCSVColumn}
                loading={csvLoading}
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            {showSuggestions && suggestions.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-bold text-gray-800 mb-3">Try searching for:</h3>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        searchImages(suggestion);
                      }}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedImages.length > 0 && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold text-gray-800">{selectedImages.length} image(s) selected</span>
                  <button
                    onClick={() => {
                      setResizeModal({ show: true, image: 'batch', download: downloadAllSelected });
                    }}
                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
                  >
                    Resize & Download All
                  </button>
                </div>
              </div>
            )}

            <ImageGrid
              images={images}
              selectedImages={selectedImages}
              onSelectImage={toggleImageSelection}
              onResizeImage={openResizeModal}
              loading={loading}
            />
          </div>
        </div>

        {csvSearchMode && Object.keys(csvResults).length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">CSV Search Results</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(csvResults).map(([term, imgs]) => (
                <div key={term} className="p-4 bg-white rounded-lg shadow">
                  <h3 className="font-bold text-gray-800 mb-3">{term}</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {imgs.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.url}
                        alt={term}
                        className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-75"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {resizeModal.show && (
        <ResizeModal
          onClose={() => setResizeModal({ show: false, image: null })}
          onDownload={resizeModal.image === 'batch' ? downloadAllSelected : downloadResizedImage}
          isBatch={resizeModal.image === 'batch'}
        />
      )}
    </div>
  );
}
