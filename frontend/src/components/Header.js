import React, { useRef } from "react";

const Header = ({ searchQuery, setSearchQuery, categoryFilter, setCategoryFilter, categories, onAdd, onImport, onExport }) => {
  const fileInput = useRef();

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      onImport(e.target.files[0]);
      e.target.value = null;
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button onClick={onAdd}>Add New Product</button>
      </div>
      <div style={{ display: "flex", gap: "10px" }}>
        <button onClick={() => fileInput.current.click()}>Import</button>
        <input type="file" accept=".csv" ref={fileInput} style={{ display: "none" }} onChange={handleFileChange} />
        <button onClick={onExport}>Export</button>
      </div>
    </div>
  );
};

export default Header;
