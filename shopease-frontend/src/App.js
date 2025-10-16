// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SellOnWebsite from "./pages/SellOnWebsite";
import ContactUs from "./pages/Customer/ContactUs";
import AboutUs from "./pages/Customer/AboutUs";
import MyCart from "./pages/Customer/MyCart";
// Auth pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

// Layout with top navbar & conditional rotator (for customers)
import CustomerLayout from "./components/CustomerLayout";
import VendorLayout from "./components/VendorLayout";

// Customer pages
import HomeCustomer from "./pages/Customer/HomeCustomer";
import MyOrders from "./pages/Customer/MyOrders";
import MyWishlist from "./pages/Customer/MyWishlist";
import CustomerProfile from "./pages/Customer/CustomerProfile";
import Categories from "./pages/Customer/Categories";
import ProductDetail from "./pages/Customer/ProductDetail";
import ProductCheckout from "./pages/Customer/ProductCheckout"; // NEW

// Vendor pages
import HomeVendor from "./pages/Vendor/HomeVendor";
import Products from "./pages/Vendor/Products";
import VendorCategories from "./pages/Vendor/Categories";
import VendorOrders from "./pages/Vendor/Orders";
import SalesAnalytics from "./pages/Vendor/SalesAnalytics";
import VendorProfile from "./pages/Vendor/Profile";

import ProtectedRoute from "./router/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to="/auth/register" replace />} />

      {/* Authentication */}
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/register" element={<Register />} />

      {/* Customer layout & routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/home/customer" element={<HomeCustomer />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/wishlist" element={<MyWishlist />} />
        <Route path="/profile" element={<CustomerProfile />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/cart" element={<MyCart />} />
        <Route path="/products/:productId" element={<ProductDetail />} />
        <Route path="/checkout" element={<ProductCheckout />} /> {/* NEW */}
      </Route>

      {/* Vendor layout & routes */}
      <Route element={<VendorLayout />}>
        <Route path="/vendor/home" element={<HomeVendor />} />
        <Route path="/vendor/products" element={<Products />} />
        <Route path="/vendor/categories" element={<VendorCategories />} />
        <Route path="/vendor/orders" element={<VendorOrders />} />
        <Route path="/vendor/analytics" element={<SalesAnalytics />} />
        <Route path="/vendor/profile" element={<VendorProfile />} />
      </Route>

      {/* Public example/demo routes */}
      <Route path="/catalog" element={<div style={{ padding: 24 }}><h2>Catalog</h2></div>} />
      {/* Removed duplicate /products/:id demo route to avoid conflict */}

      {/* Protected admin route example */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<div style={{ padding: 24 }}><h2>Admin Page</h2></div>} />
      </Route>

      <Route path="/sell" element={<SellOnWebsite />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/auth/register" replace />} />
    </Routes>
  );
}
