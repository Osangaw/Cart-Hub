import React, { useEffect } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCartItems } from "./actions/cart.Action";

import store from "./store";
import Homepage from "./container/homepage";
import SignIn from "./container/signin";
import SignUp from "./container/signup";
import ProductDetails from "./container/productDetails";
import Cart from "./container/cart";
import Checkout from "./container/checkout";
import ResetPassword from "./container/reset-password";
import AddProduct from "./container/addProduct";
import EditProduct from "./container/editProduct";
import AdminDashboard from "./container/dashboard";
import SellerDashboard from "./container/sellerDashboard";
import Storefront from "./container/storefront";
import OrderPage from "./container/orders";
import Profile from "./container/profile";
import { isUserLoggedIn } from "./actions/auth.Action";

window.store = store;

// Route Guard for Seller or Admin routes
const SellerOrAdminRoute = ({ children }) => {
  const { authenticate, user } = useSelector((state) => state.auth);
  const token = localStorage.getItem("token");

  if (!authenticate && !token) {
    return <Navigate to="/signIn" replace />;
  }

  const storedUser = user?.role
    ? user
    : JSON.parse(localStorage.getItem("user") || "{}");

  if (storedUser?.role !== "seller" && storedUser?.role !== "admin") {
    return <Navigate to="/profile" replace />;
  }

  return children;
};

// Route Guard for Admin-only routes
const AdminRoute = ({ children }) => {
  const { authenticate, user } = useSelector((state) => state.auth);
  const token = localStorage.getItem("token");

  if (!authenticate && !token) {
    return <Navigate to="/signIn" replace />;
  }

  const storedUser = user?.role
    ? user
    : JSON.parse(localStorage.getItem("user") || "{}");

  if (storedUser?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  // RESTORE SESSION (Runs once on load)
  useEffect(() => {
    if (!auth.authenticate) {
      dispatch(isUserLoggedIn());
    }
  }, [auth.authenticate, dispatch]);

  // RESTORE CART (Runs when user is logged in)
  useEffect(() => {
    if (auth.authenticate) {
      dispatch(getCartItems());
    }
  }, [auth.authenticate, dispatch]);

  return (
    <div className="APP">
      <Routes>
        {/* Public Storefront Routes */}
        <Route path="/" element={<Homepage />} />
        <Route path="/signUp" element={<SignUp />} />
        <Route path="/signIn" element={<SignIn />} />
        <Route path="/product/:productId" element={<ProductDetails />} />
        <Route path="/store/:sellerId" element={<Storefront />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Authenticated Customer Routes */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<OrderPage />} />
        <Route path="/profile" element={<Profile />} />

        {/* Seller & Admin Product Management Routes */}
        <Route
          path="/product/add"
          element={
            <SellerOrAdminRoute>
              <AddProduct />
            </SellerOrAdminRoute>
          }
        />
        <Route
          path="/product/edit/:id"
          element={
            <SellerOrAdminRoute>
              <EditProduct />
            </SellerOrAdminRoute>
          }
        />
        <Route
          path="/seller/dashboard"
          element={
            <SellerOrAdminRoute>
              <SellerDashboard />
            </SellerOrAdminRoute>
          }
        />

        {/* Admin-Only Platform Dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
