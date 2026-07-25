import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUser, FaPencilAlt, FaTrash } from "react-icons/fa";
import toast from "react-hot-toast";
import Mafa from "../assets/Mafa.PNG"; 
import "../Cart.css";

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [tableNumber, setTableNumber] = useState("");
  const [description, setDescription] = useState(""); 

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartItems(savedCart);
  }, []);

  const groupedCart = cartItems.reduce((acc, item) => {
    const key = item.id || item._id || item.name;
    if (!acc[key]) {
      acc[key] = { ...item, quantity: 1 };
    } else {
      acc[key].quantity += 1;
    }
    return acc;
  }, {});

  const groupedList = Object.values(groupedCart);

  const totalAmount = cartItems.reduce((acc, item) => acc + Number(item.price), 0);

  const handleRemoveOne = (itemToRemove) => {
    const index = cartItems.findIndex(
      (item) => (item.id || item._id || item.name) === (itemToRemove.id || itemToRemove._id || itemToRemove.name)
    );
    if (index !== -1) {
      const updatedCart = [...cartItems];
      updatedCart.splice(index, 1);
      setCartItems(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      toast.success(`Removed one ${itemToRemove.name}`);
    }
  };

  const handleEditQuantity = (itemToEdit) => {
    const newQty = prompt(`Enter new quantity for ${itemToEdit.name}:`, itemToEdit.quantity);
    if (newQty !== null && !isNaN(newQty) && Number(newQty) >= 0) {
      const qtyNum = parseInt(newQty, 10);
      const otherItems = cartItems.filter(
        (item) => (item.id || item._id || item.name) !== (itemToEdit.id || itemToEdit._id || itemToEdit.name)
      );
      const newEntries = Array(qtyNum).fill(itemToEdit);
      const updatedCart = [...otherItems, ...newEntries];

      setCartItems(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      toast.success(`Updated ${itemToEdit.name} quantity to ${qtyNum}`);
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      return toast.error("Your cart is empty!");
    }
    if (!tableNumber.trim()) {
      return toast.error("Please enter your Table Number before checkout!");
    }

    const orderItemsSummary = groupedList
      .map((item) => `${item.name} x${item.quantity}`)
      .join(", ");

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: tableNumber,
          customer: "Guest User",
          items: orderItemsSummary,
          total: totalAmount,
          description: description, 
        }),
      });

      if (response.ok) {
        toast.success(`Order placed for Table ${tableNumber}!`);
        localStorage.removeItem("cart");
        setCartItems([]);
        setTableNumber("");
        setDescription(""); 
        navigate("/dashboard");
      } else {
        toast.error("Failed to place order.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server connection error.");
    }
  };

  return (
    <div className="cartPageContainer">
      <nav className="cartNav">
        <div className="navTop" onClick={() => navigate("/")}>
          <img src={Mafa} alt="Brew Logo" className="CartLogo" />
          <span className="logoName">Brew</span>
        </div>

        <div className="navActions">
          <span className="navLink" onClick={() => navigate("/")}>Home</span>
          <span className="navLink" onClick={() => navigate("/menu")}>Menu</span>
          <FaSearch className="navIcon" onClick={() => navigate("/dashboard")} />
          <div className="cartIconWrapper" onClick={() => navigate("/cart")}>
            <FaShoppingCart className="navIcon" />
            {cartItems.length > 0 && <span className="cartBadge">{cartItems.length}</span>}
          </div>
          <FaUser className="navIcon" onClick={() => navigate("/profile")} />
        </div>
      </nav>

      <main className="cartContent">
        <h2 className="cartTitle">Your Cart</h2>

        {groupedList.length === 0 ? (
          <p className="emptyCartText">Your cart is currently empty.</p>
        ) : (
          <div className="cartGrid">
            {groupedList.map((item) => {
              const imageUrl = item.image?.startsWith("http")
                ? item.image
                : `http://localhost:5000/uploads/${item.image}`;

              return (
                <div key={item.id || item._id || item.name} className="cartCard">
                  <div className="cardImgBox">
                    <img src={imageUrl} alt={item.name} />
                  </div>
                  <div className="cardGreenFooter">
                    <span className="cartItemName">{item.name}</span>
                    <div className="cardControls">
                      <FaPencilAlt
                        className="cardIcon"
                        onClick={() => handleEditQuantity(item)}
                        title="Edit Quantity"
                      />
                      <span className="cartItemPrice">
                        Rs. {item.price} {item.quantity > 1 ? `(x${item.quantity})` : ""}
                      </span>
                      <FaTrash
                        className="cardIcon"
                        onClick={() => handleRemoveOne(item)}
                        title="Remove One"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <section className="summarySection">
          <h3 className="summaryHeading">Order Summary</h3>
          <div className="summaryDivider"></div>

          <div className="summaryList">
            {groupedList.map((item, index) => (
              <div key={index} className="summaryRow">
                <span className="summaryItemText">
                  {item.name.toLowerCase()} x{item.quantity}
                </span>
                <span className="summaryItemPrice">
                  Rs. {item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="summaryDivider"></div>
        </section>

        <section className="checkoutBar">
          <div className="totalAndTable">
            <span className="totalText">Total Amount: Rs. {totalAmount}</span>
            <div className="tableInputGroup">
              <label htmlFor="tableNo">Table No:</label>
              <input
                id="tableNo"
                type="text"
                placeholder=""
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="tableInput"
              />
            </div>

            <div className="descriptionInputGroup">
              <label htmlFor="orderDesc">Order Note:</label>
              <input
                id="orderDesc"
                type="text"
                placeholder=""
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="descriptionInput"
              />
            </div>
          </div>

          <button className="checkoutBtn" onClick={handleCheckout}>
            Checkout
          </button>
        </section>
      </main>
    </div>
  );
};

export default Cart;