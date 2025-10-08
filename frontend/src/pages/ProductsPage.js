import React, { useState, useEffect } from "react";
import axios from "axios";
import ProductTable from "../components/ProductTable";
import InventorySidebar from "../components/InventorySidebar";
import AddProductModal from "../components/AddProductModal";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL;

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) => {
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (category ? p.category === category : true)
    );
  });

  // Import CSV
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("csvFile", file);

    try {
      await axios.post(`${API_URL}/api/products/import`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Import failed");
    }
  };

  // Export CSV
  const handleExport = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products/export`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "products.csv");
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  };

  return (
    <div style={{ padding: "20px", display: "flex", flexDirection: "row", gap: "10px" }}>
      <div style={{ flex: 1 }}>
        <h1>Inventory Management</h1>
        <div style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {[...new Set(products.map((p) => p.category))].map((cat, idx) => (
              <option key={idx} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button onClick={() => setShowAdd(true)}>Add New Product</button>
          <label style={{ cursor: "pointer", color: "blue" }}>
            Import
            <input type="file" accept=".csv" onChange={handleImport} style={{ display: "none" }} />
          </label>
          <button onClick={handleExport}>Export</button>
        </div>

        <ProductTable
          products={filteredProducts}
          refresh={fetchProducts}
          setSelectedProduct={setSelectedProduct}
        />
      </div>

      {selectedProduct && (
        <InventorySidebar product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}

      {showAdd && <AddProductModal onClose={() => setShowAdd(false)} refresh={fetchProducts} />}
    </div>
  );
};

export default ProductsPage;
