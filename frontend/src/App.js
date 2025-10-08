import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "./components/Header";
import ProductTable from "./components/ProductTable";
import AddProductModal from "./components/AddProductModal";
import InventorySidebar from "./components/InventorySidebar";

function App() {
  const [products, setProducts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/products`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHistory = async (productId) => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/products/${productId}/history`);
      setInventoryHistory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = () => setShowAddModal(true);
  const handleCloseModal = () => setShowAddModal(false);

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    fetchHistory(product.id);
  };

  const handleImport = async (file) => {
    const formData = new FormData();
    formData.append("csvFile", file);
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/products/import`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert("Failed to import CSV");
    }
  };

  const handleExport = () => {
    window.open(`${process.env.REACT_APP_API_URL}/api/products/export`, "_blank");
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

  return (
    <div style={{ padding: "20px" }}>
      <h1>Inventory Management</h1>
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        categories={uniqueCategories}
        onAdd={handleAddProduct}
        onImport={handleImport}
        onExport={handleExport}
      />
      <ProductTable
        products={filteredProducts}
        refresh={fetchProducts}
        setSelectedProduct={handleSelectProduct}
      />
      {showAddModal && <AddProductModal closeModal={handleCloseModal} refresh={fetchProducts} />}
      {selectedProduct && (
        <InventorySidebar
          product={selectedProduct}
          history={inventoryHistory}
          close={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

export default App;
