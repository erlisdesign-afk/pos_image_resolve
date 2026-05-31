export default function CSVUpload({
  onUpload,
  csvData,
  selectedColumn,
  onColumnSelect,
  onSearch,
  loading
}) {
  const columns = csvData.length > 0 ? Object.keys(csvData[0]) : [];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Upload CSV File
        </label>
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {columns.length > 0 && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Column
            </label>
            <select
              value={selectedColumn || ''}
              onChange={(e) => onColumnSelect(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a column...</option>
              {columns.map(col => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onSearch}
            disabled={!selectedColumn || loading}
            className="w-full px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white rounded-lg font-semibold transition"
          >
            {loading ? 'Searching...' : `Search ${csvData.length} items`}
          </button>

          <div className="mt-3 text-xs text-gray-600">
            Loaded: {csvData.length} rows, {columns.length} columns
          </div>
        </>
      )}
    </div>
  );
}
