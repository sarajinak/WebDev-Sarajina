import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUser, FaPlusCircle } from "react-icons/fa";
import toast from "react-hot-toast";
import Mafa from "../assets/Mafa.PNG"; 
import "../Menu.css";

const Menu = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetchProducts();

    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(savedCart.length);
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

  const handleAddToCart = (product) => {
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];
    const updatedCart = [...existingCart, product];

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCartCount(updatedCart.length);

    toast.success(`Added ${product.name} to cart!`);
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="menuPageContainer">
      <nav className="dashboardNav">
        <div className="navTop" onClick={() => navigate("/dashboard")}>
          <img src={Mafa} alt="Brew Logo" className="MenuLogo" />
          <span className="logoName">Brew</span>
        </div>

        <div className="navActions">
          <span className="navLink" onClick={() => navigate("/dashboard")}>
            Home
          </span>
          <span className="navLink activeLink" onClick={() => navigate("/menu")}>
            Menu
          </span>

          <div className="search">
            {showSearch && (
              <input
                type="text"
                className="searchBar"
                placeholder="Search menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            )}
            <FaSearch
              className="navIcon"
              onClick={() => setShowSearch(!showSearch)}
            />
          </div>

          <div className="cart" onClick={() => navigate("/cart")}>
            <FaShoppingCart className="navIcon" />
            {cartCount > 0 && <span className="cartLogo">{cartCount}</span>}
          </div>

          <FaUser className="navIcon" onClick={() => navigate("/profile")} />
        </div>
      </nav>

      <main className="menuContent">
        <h2 className="menuTitle">Menu</h2>

        {filteredProducts.length === 0 ? (
          <p className="noResults">No items matched your search.</p>
        ) : (
          <div className="menuGrid">
            {filteredProducts.map((product) => {
              const imageUrl = product.image?.startsWith("http")
                ? product.image
                : `http://localhost:5000/uploads/${product.image}`;

              return (
                <div key={product.id || product._id} className="menuCard">
                  <div className="cardImgBox">
                    <img src={imageUrl} alt={product.name} />
                  </div>
                  <div className="cardFooter">
                    <span className="itemName">{product.name}</span>
                    <div className="priceRow">
                      <span>Rs. {product.price}</span>
                      <FaPlusCircle
                        className="addBtn"
                        onClick={() => handleAddToCart(product)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Menu;