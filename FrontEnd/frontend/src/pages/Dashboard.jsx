import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUser, FaPlusCircle, FaArrowRight, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";
import Mafa from "../assets/Mafa.PNG"; 
import Banner from "../assets/Matcha.PNG";
import "../Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [welcomeMessage, setWelcomeMessage] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchAnnouncement();

    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(savedCart.length);
  }, []);

  const fetchAnnouncement = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/announcement");
      const data = await response.json();
      if (data.message) setWelcomeMessage(data.message);
    } catch (err) {
      console.log("Could not fetch announcement:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products");
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.log(err);
      setProducts([
      
      ]);
    }
  };

  const handleAddToCart = (product) => {
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];
    const updatedCart = [...existingCart, product];
    
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCartCount(updatedCart.length);

    toast.success(`Added ${product.name} to cart!`);
  };

  const handleScrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 240, behavior: "smooth" });
    }
  };

  const filteredProducts = products.filter((p) => {
    const itemName = p.name || p.title || p.productName || "";
    return itemName.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  const toggleSearch = () => {
    if (showSearch) {
      setSearchQuery(""); 
    }
    setShowSearch(!showSearch);
  };

  return (
    <div className="dashboardContainer">
      <nav className="dashboardNav">
        <div className="navTop" onClick={() => navigate("/dashboard")}>
          <img src={Mafa} alt="Brew Logo" className="DashboardLogo" />
          <span className="logoName">Brew</span>
        </div>

        <div className="navActions">
          <span className="navLink" onClick={() => navigate("/dashboard")}>Home</span>
          <span className="navLink" onClick={() => navigate("/menu")}>Menu</span>

          <div className="search">
            {showSearch && (
              <input
                type="text"
                className="searchBar"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            )}
            {showSearch ? (
              <FaTimes className="navIcon" onClick={toggleSearch} title="Close search" />
            ) : (
              <FaSearch className="navIcon" onClick={toggleSearch} title="Search" />
            )}
          </div>

          <div className="cart" onClick={() => navigate("/cart")}>
            <FaShoppingCart className="navIcon" />
            {cartCount > 0 && <span className="cartLogo">{cartCount}</span>}
          </div>

          <FaUser className="navIcon" onClick={() => navigate("/profile")} />
        </div>
      </nav>

      <main className="dashboard">
        <div className="welcome">
          <div className="welcomeText">
            <h2>Welcome to Brew!</h2>
            {welcomeMessage && <p className="welcomeSubtext">{welcomeMessage}</p>}
          </div>
          <div className="bannerImage">
            <img src={Banner} alt="Iced Matcha" className="banner-img" />
          </div>
        </div>

        <div className="products">
          <h3>
            Our Products{" "}
            <FaArrowRight
              className="arrow-btn"
              onClick={handleScrollRight}
              title="Scroll products"
            />
          </h3>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="noResultsContainer">
            <p className="noResultsText">
              {searchQuery.trim() !== "" ? (
                <>No results found for <strong>"{searchQuery}"</strong></>
              ) : (
                "No products available right now."
              )}
            </p>
            {searchQuery.trim() !== "" && (
              <button className="clearSearchBtn" onClick={() => setSearchQuery("")}>
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="productsContainer" ref={scrollRef}>
            {filteredProducts.map((product) => {
              const imageUrl = product.image?.startsWith("http")
                ? product.image
                : `http://localhost:5000/uploads/${product.image}`;

              return (
                <div key={product.id || product._id} className="productCard">
                  <div className="cardBox">
                    <img src={imageUrl} alt={product.name || "Product"} />
                  </div>
                  <div className="cardBottom">
                    <span className="productTitle">{product.name}</span>
                    <div className="cardFooter">
                      <span className="productPrice">Rs. {product.price}</span>
                      <FaPlusCircle
                        className="add-btn"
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

export default Dashboard;