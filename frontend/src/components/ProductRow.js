import React, { useState } from "react";
import axios from "axios";

const ProductRow = ({ product, onUpdate, onDelete, openHistory }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...product });

  const handleSave = async () => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/api/products/${product.id}`, formData);
      setIsEditing(false);
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.error || "Update failed");
    }
  };

  const statusColor = product.stock === 0 ? "red" : "green";

  return (
    <tr>
      <td>
        {isEditing ? (
          <input value={formData.image} onChange={(e) => setFormData({ ...formData, image: e.target.value })} />
        ) : (
          product.image && <img src={product.image} alt={product.name} width="50" />
        )}
      </td>
      <td>{isEditing ? <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /> : product.name}</td>
      <td>{isEditing ? <input value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} /> : product.unit}</td>
      <td>{isEditing ? <input value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} /> : product.category}</td>
      <td>{isEditing ? <input value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} /> : product.brand}</td>
      <td>{isEditing ? <input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })} /> : product.stock}</td>
      <td style={{ color: statusColor }}>{product.stock === 0 ? "Out of Stock" : "In Stock"}</td>
      <td>
        {isEditing ? (
          <button onClick={handleSave}>Save</button>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)}>Edit</button>
            <button onClick={() => onDelete(product.id)} style={{ marginLeft: "5px" }}>Delete</button>
            <button onClick={() => openHistory(product.id)} style={{ marginLeft: "5px" }}>History</button>
          </>
        )}
      </td>
    </tr>
  );
};

export default ProductRow;
