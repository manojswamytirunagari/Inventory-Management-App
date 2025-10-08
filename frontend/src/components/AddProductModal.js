import React, { useState } from "react";
import axios from "axios";

const AddProductModal = ({ closeModal, refresh }) => {
  const [formData, setFormData] = useState({
    name: "",
    unit: "",
    category: "",
    brand: "",
    stock: 0,
    status: "In Stock",
    image: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/api/products`, formData);
      refresh(); 
      closeModal();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to add product");
    }
  };

  return (
    <div style={modalStyles.overlay}>
      <div style={modalStyles.content}>
        <h2>Add New Product</h2>
        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
          <input name="unit" placeholder="Unit" value={formData.unit} onChange={handleChange} />
          <input name="category" placeholder="Category" value={formData.category} onChange={handleChange} />
          <input name="brand" placeholder="Brand" value={formData.brand} onChange={handleChange} />
          <input
            name="stock"
            type="number"
            placeholder="Stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
          />
          <input name="status" placeholder="Status" value={formData.status} onChange={handleChange} />
          <input name="image" placeholder="Image URL" value={formData.image} onChange={handleChange} />
          <div style={{ marginTop: "10px" }}>
            <button type="submit">Add</button>
            <button type="button" onClick={closeModal} style={{ marginLeft: "10px" }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    background: "white",
    padding: "20px",
    borderRadius: "8px",
    width: "400px",
  },
};

export default AddProductModal;
