import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FaPlus, FaBox, FaShoppingBag, FaTrash } from "react-icons/fa"; 
import Mafa from "../assets/Mafa.PNG";
import "../AdminDashboard.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("addProduct");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Drinks");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
}, []);

 const fetchProducts = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/products");
    const data = await res.json();
        console.log("Fetched products from server:", data);
    if (Array.isArray(data)) {
      setProducts(data);
    } else if (Array.isArray(data.products)) {
      setProducts(data.products);
    } else {
      setProducts([]);
    }
  } catch (err) {
    console.error("Error fetching products:", err);
  }
};

useEffect(() => {
  fetchProducts();
}, []);

  const fetchOrders = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/orders");
    const data = await res.json();
    setOrders(data);
  } catch (err) {
    console.error("Failed to fetch live orders:", err);
  }
};

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

 const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!name || !price || !imageFile) {
      return toast.error("Please fill in all fields");
    }
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("image", imageFile);

      const response = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        body: formData,
      });

      const newProduct = await response.json();

      if (response.ok) {
        toast.success("Product added successfully!");
        setName("");
        setPrice("");
        setImageFile(null);
        setImagePreview(null);
        if (newProduct) {
          setProducts((prev) => [newProduct, ...prev]);
        } else {
          fetchProducts();
        }
      } else {
        toast.error(newProduct.message || "Failed to add product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Product deleted successfully");
        setProducts((prev) => prev.filter((item) => item.id !== id));
      } else {
        toast.error("Failed to delete product");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    }
  };
  const handleSaveAnnouncement = async (e) => {
  e.preventDefault();
  try {
    const res = await fetch("http://localhost:5000/api/announcement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: announcement }),
    });

    if (res.ok) {
      toast.success("Subtext updated successfully!");
      setAnnouncement("");
    }
  } catch (err) {
    console.log(err);
    toast.error("Error connecting to server");
  }
};
const handleDeleteOrder = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/orders/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Order deleted successfully");
        setOrders((prev) => prev.filter((order) => (order.id || order._id) !== id));
      } else {
        toast.error("Failed to delete order");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    }
  };

  return (
  <div className="adminContainer">
    <header className="adminTop">
      <div className="adminLogo">
        <img src={Mafa} alt="Brew Logo" className="brewLogo" />
        <h2>Brew Admin Dashboard</h2>
      </div>
    </header>

    <div className="adminBody">
      <aside className="adminSidebar">
        <button
          className={`sidebar-btn ${activeTab === "addProduct" ? "active" : ""}`}
          onClick={() => setActiveTab("addProduct")}
        >
          <FaPlus /> Add Product
        </button>
        <button
          className={`sidebar-btn ${activeTab === "products" ? "active" : ""}`}
          onClick={() => setActiveTab("products")}
        >
          <FaBox /> Menu Items ({products.length})
        </button>
        <button
          className={`sidebar-btn ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          <FaShoppingBag /> Orders ({orders.length})
        </button>
      </aside>

      <main className="adminContent">
        {activeTab === "addProduct" && (
          <>
            <div className="adminCard" style={{ marginBottom: "20px" }}>
              <h3>Banner Text</h3>
              <form onSubmit={handleSaveAnnouncement} style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder=""
                  style={{ flex: 1, padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
                />
                <button type="submit" className="submit-btn" style={{ width: "auto", marginTop: 0 }}>
                  Save
                </button>
              </form>
            </div>

            <div className="adminCard">
              <h3>Add New Item to Menu</h3>
              <form onSubmit={handleAddProduct} className="addProduct">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price (Rs.)</label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Drinks">Drinks</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Snacks">Food</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Product Photo</label>
                  <label htmlFor="fileUpload" className="uploadBox">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="image-preview" />
                    ) : (
                      <div className="uploadPlaceholder">
                        <span>Click to upload image</span>
                      </div>
                    )}
                  </label>
                  <input
                    id="fileUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Uploading..." : "Save Product"}
                </button>
              </form>
            </div>
          </>
        )}

        {activeTab === "products" && (
          <div className="adminCard">
            <h3>Current Menu Products</h3>
            <div className="adminProducts">
              {products.map((item) => (
                <div key={item.id || item._id} className="adminItem">
                  <img
                    src={
                      item.image?.startsWith("http")
                        ? item.image
                        : `http://localhost:5000/uploads/${item.image}`
                    }
                    alt={item.name}
                  />
                  <div className="itemInfo">
                    <strong>{item.name}</strong>
                    <span>Rs. {item.price}</span>
                  </div>

                  <button
                    className="deleteItem"
                    onClick={() => handleDeleteProduct(item.id || item._id)}
                    title="Delete Item"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
  <div className="adminCard">
    <h3>Customer Table Orders ({orders.length})</h3>
    {orders.length === 0 ? (
      <p style={{ padding: "15px", color: "#666" }}>No orders placed yet.</p>
    ) : (
      <table className="orders-table">
        <thead>
          <tr>
            <th>Table No.</th>
            <th>Customer</th>
            <th>Items Ordered</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const orderId = order.id || order._id;
            return (
              <tr key={orderId}>
                <td>
                  <strong style={{ color: "#27ae60" }}>
                    Table #{order.tableNumber || order.table_number}
                  </strong>
                </td>
                <td>{order.customer}</td>
                <td>
                  <div>{order.items}</div>
                  {order.description && (
                    <small style={{ color: "#e67e22", display: "block", marginTop: "4px", fontStyle: "italic" }}>
                      <strong>Note:</strong> "{order.description}"
                    </small>
                  )}
                </td>
                <td>Rs. {order.total}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteOrder(orderId)}
                    title="Delete Order"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    )}
  </div>
)}
      </main>
    </div>
  </div>
);
}

export default AdminDashboard;