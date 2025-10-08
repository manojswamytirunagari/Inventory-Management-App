import React from "react";

const InventorySidebar = ({ product, history, close }) => {
  return (
    <div style={{
      position: "fixed", top: 0, right: 0, width: "300px", height: "100%",
      backgroundColor: "#f1f1f1", padding: "10px", overflowY: "scroll"
    }}>
      <h3>Inventory History</h3>
      <button onClick={close} style={{ float: "right" }}>Close</button>
      {history.length === 0 && <p>No history available.</p>}
      {history.map((h) => (
        <div key={h.id} style={{ borderBottom: "1px solid #ccc", marginBottom: "5px" }}>
          <p>Old: {h.old_quantity}, New: {h.new_quantity}</p>
          <p>Date: {new Date(h.change_date).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
};

export default InventorySidebar;
