import React, { useState } from "react";
import axios from "axios";

const ProductTable = ({ products, refresh, setSelectedProduct }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const handleEdit = (product) => {
    setEditingId(product.id);
    setEditData({ ...product });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: value });
  };

  const handleSave = async (id) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/api/products/${id}`, editData);
      setEditingId(null);
      refresh();
    } catch (err) {
      console.error(err);
      alert("Failed to update product");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/products/${id}`);
      refresh();
    } catch (err) {
      console.error(err);
      alert("Failed to delete product");
    }
  };

  return (
    <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th>Image</th>
          <th>Name</th>
          <th>Unit</th>
          <th>Category</th>
          <th>Brand</th>
          <th>Stock</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {products.length === 0 && (
          <tr>
            <td colSpan="8" style={{ textAlign: "center" }}>No products available</td>
          </tr>
        )}
        {products.map((p) => {
          const isEditing = editingId === p.id;
          const status = p.stock === 0 ? "Out of Stock" : "In Stock";
          const statusColor = p.stock === 0 ? "red" : "green";

          return (
            <tr key={p.id}>
              <td>
                {isEditing ? (
                  <input type="text" name="image" value={editData.image} onChange={handleChange} />
                ) : (
                  p.image && <img src={p.image} alt={p.name} width="50" />
                )}
              </td>
              <td>{isEditing ? <input name="name" value={editData.name} onChange={handleChange} /> : p.name}</td>
              <td>{isEditing ? <input name="unit" value={editData.unit} onChange={handleChange} /> : p.unit}</td>
              <td>{isEditing ? <input name="category" value={editData.category} onChange={handleChange} /> : p.category}</td>
              <td>{isEditing ? <input name="brand" value={editData.brand} onChange={handleChange} /> : p.brand}</td>
              <td>{isEditing ? <input name="stock" type="number" value={editData.stock} onChange={handleChange} /> : p.stock}</td>
              <td style={{ color: statusColor }}>{status}</td>
              <td>
                {isEditing ? (
                  <button onClick={() => handleSave(p.id)}>Save</button>
                ) : (
                  <>
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)} style={{ marginLeft: "5px" }}>Delete</button>
                    <button onClick={() => setSelectedProduct(p)} style={{ marginLeft: "5px" }}>History</button>
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default ProductTable;
