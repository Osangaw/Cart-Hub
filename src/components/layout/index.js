import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Badge,
  Snackbar,
  Alert,
  Menu,
  MenuItem,
  Avatar,
  ListItemIcon,
  Divider,
  IconButton,
  Tooltip,
  InputBase,
  Container,
  Button,
  Chip,
} from "@mui/material";

// Icons
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { signout } from "../../actions/auth.Action";
import { searchProducts } from "../../actions/product.Action";
import { productConstants } from "../../actions/constants";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const auth = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart);
  const cartCount = cart.cartItems ? cart.cartItems.length : 0;

  const role = auth.user?.role || "user";
  const isAdmin = role === "admin";
  const isSeller = role === "seller";

  // Show Search ONLY on Homepage AND if not Admin
  const showSearch = !isAdmin && location.pathname === "/";

  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    if (location.state?.welcome && auth.user) {
      setUserName(auth.user.name || "User");
      setWelcomeOpen(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, auth.user]);

  const handleCloseWelcome = () => setWelcomeOpen(false);
  const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    dispatch(signout());
    navigate("/signIn");
  };

  const handleNavigate = (path) => {
    handleMenuClose();
    navigate(path);
  };

  const onSearch = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      if (searchTerm.trim()) {
        dispatch(searchProducts(searchTerm));
        navigate("/");
      }
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    dispatch({
      type: productConstants.SEARCH_PRODUCT_SUCCESS,
      payload: { products: [] },
    });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#FAF9F6",
      }}
    >
      {/* WELCOME TOAST */}
      <Snackbar
        open={welcomeOpen}
        autoHideDuration={4000}
        onClose={handleCloseWelcome}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ mt: 8 }}
      >
        <Alert
          onClose={handleCloseWelcome}
          severity="success"
          variant="filled"
          sx={{
            width: "100%",
            bgcolor: "#141414",
            color: "#FFFFFF",
            borderRadius: 2,
          }}
        >
          Welcome back, {userName}!
        </Alert>
      </Snackbar>

      {/* TOP ANNOUNCEMENT BAR */}
      <Box
        sx={{
          bgcolor: "#6A1B1A",
          color: "#FFFFFF",
          py: 0.75,
          px: 2,
          textAlign: "center",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            letterSpacing: "0.04em",
            fontSize: { xs: "0.7rem", sm: "0.75rem" },
            display: "block",
          }}
        >
          CURATED MULTI-VENDOR MARKETPLACE • NATIONWIDE DELIVERY • SECURED BY
          PAYSTACK
        </Typography>
      </Box>

      {/* --- STICKY FROSTED HEADER --- */}
      <Box
        component="header"
        sx={{
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #EAE8E3",
          position: "sticky",
          top: 0,
          zIndex: 1100,
        }}
      >
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: { xs: 64, md: 72 },
              gap: 2,
            }}
          >
            {/* 1. BRAND LOGO */}
            <Box
              onClick={() => navigate("/")}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                userSelect: "none",
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1.5,
                  bgcolor: "#6A1B1A",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "1.05rem",
                }}
              >
                C
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  color: "#141414",
                  fontSize: { xs: "1.15rem", md: "1.35rem" },
                }}
              >
                Cart
                <Box component="span" sx={{ color: "#6A1B1A" }}>
                  Hub
                </Box>
              </Typography>
            </Box>

            {/* 2. SEARCH BAR */}
            {showSearch && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: searchFocused ? "#FFFFFF" : "#F4F2ED",
                  border: searchFocused
                    ? "1.5px solid #6A1B1A"
                    : "1.5px solid transparent",
                  borderRadius: 2.5,
                  px: 1.5,
                  flex: { xs: 1, sm: "initial" },
                  width: { sm: "260px", md: "400px" },
                  height: 42,
                  transition: "all 0.2s ease",
                }}
              >
                <SearchIcon
                  sx={{
                    color: searchFocused ? "#6A1B1A" : "#888",
                    cursor: "pointer",
                    fontSize: 20,
                  }}
                  onClick={onSearch}
                />
                <InputBase
                  placeholder="Search products, stores..."
                  sx={{
                    flex: 1,
                    ml: 1,
                    fontSize: "0.9rem",
                    color: "#141414",
                  }}
                  value={searchTerm}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={onSearch}
                />
                {searchTerm && (
                  <IconButton
                    size="small"
                    onClick={handleClearSearch}
                    sx={{ p: 0.3, color: "#888" }}
                  >
                    <CloseIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                )}
              </Box>
            )}

            {/* 3. RIGHT SIDE ACTIONS */}
            <Box
              sx={{
                display: "flex",
                gap: { xs: 1, sm: 1.5 },
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              {/* Seller Studio Quick Pill (Desktop, Logged-in Seller) */}
              {auth.authenticate && isSeller && (
                <Button
                  startIcon={<StorefrontOutlinedIcon sx={{ fontSize: 18 }} />}
                  onClick={() => navigate("/seller/dashboard")}
                  sx={{
                    display: { xs: "none", md: "inline-flex" },
                    bgcolor: "#F7F6F2",
                    border: "1px solid #EAE8E3",
                    color: "#141414",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: 2,
                    px: 1.75,
                    "&:hover": {
                      borderColor: "#6A1B1A",
                      color: "#6A1B1A",
                      bgcolor: "rgba(106, 27, 26, 0.04)",
                    },
                  }}
                >
                  Seller Studio
                </Button>
              )}

              {/* Sell on CartHub CTA (Desktop, Buyer or Guest) */}
              {!isAdmin && !isSeller && (
                <Button
                  onClick={() =>
                    navigate(auth.authenticate ? "/profile" : "/signUp")
                  }
                  sx={{
                    display: { xs: "none", lg: "inline-flex" },
                    color: "#6A1B1A",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    px: 1.5,
                    "&:hover": { bgcolor: "rgba(106, 27, 26, 0.05)" },
                  }}
                >
                  Sell on CartHub
                </Button>
              )}

              {/* Quick Orders Link (Desktop, Logged-in non-admin) */}
              {auth.authenticate && !isAdmin && (
                <Button
                  onClick={() => navigate("/orders")}
                  sx={{
                    display: { xs: "none", md: "inline-flex" },
                    color: "#141414",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    px: 1.5,
                    "&:hover": { bgcolor: "#F4F2ED" },
                  }}
                >
                  Orders
                </Button>
              )}

              {/* Cart Button (Non-admin) */}
              {!isAdmin && (
                <Tooltip title="Shopping Bag">
                  <Box
                    onClick={() => navigate("/cart")}
                    sx={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      px: { xs: 1, sm: 1.5 },
                      py: 0.8,
                      borderRadius: 2,
                      transition: "background-color 0.2s",
                      "&:hover": { bgcolor: "#F4F2ED" },
                    }}
                  >
                    <Badge
                      badgeContent={cartCount}
                      sx={{
                        "& .MuiBadge-badge": {
                          bgcolor: "#6A1B1A",
                          color: "#FFFFFF",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          height: 18,
                          minWidth: 18,
                        },
                      }}
                    >
                      <ShoppingBagOutlinedIcon
                        sx={{ color: "#141414", fontSize: 23 }}
                      />
                    </Badge>
                    <Typography
                      sx={{
                        display: { xs: "none", sm: "block" },
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: "#141414",
                      }}
                    >
                      Bag
                    </Typography>
                  </Box>
                </Tooltip>
              )}

              {/* Guest Sign In Button on Desktop */}
              {!auth.authenticate && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate("/signIn")}
                  sx={{
                    display: { xs: "none", sm: "inline-flex" },
                    borderColor: "#141414",
                    color: "#141414",
                    fontWeight: 700,
                    borderRadius: 2,
                    px: 2,
                    "&:hover": {
                      borderColor: "#6A1B1A",
                      color: "#6A1B1A",
                      bgcolor: "rgba(106, 27, 26, 0.04)",
                    },
                  }}
                >
                  Sign In
                </Button>
              )}

              {/* Account Avatar & Dropdown Menu */}
              <Box>
                <Tooltip title="Account">
                  <IconButton
                    onClick={handleMenuClick}
                    size="small"
                    sx={{
                      p: 0.4,
                      border: "1.5px solid",
                      borderColor: auth.authenticate ? "#6A1B1A" : "#E0DDD7",
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: auth.authenticate ? "#6A1B1A" : "#F4F2ED",
                        color: auth.authenticate ? "#FFFFFF" : "#141414",
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      {auth.authenticate && auth.user?.name ? (
                        auth.user.name.charAt(0).toUpperCase()
                      ) : (
                        <PersonOutlineIcon fontSize="small" />
                      )}
                    </Avatar>
                  </IconButton>
                </Tooltip>

                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  onClick={handleMenuClose}
                  PaperProps={{
                    elevation: 0,
                    sx: {
                      minWidth: 235,
                      borderRadius: 2.5,
                      border: "1px solid #EAE8E3",
                      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.08)",
                      mt: 1.5,
                      p: 0.5,
                    },
                  }}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                >
                  {auth.authenticate ? (
                    <Box>
                      {/* User Header inside Menu */}
                      <Box sx={{ px: 2, py: 1.2 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                          {auth.user?.name || "Account"}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          noWrap
                        >
                          {auth.user?.email}
                        </Typography>

                        {(isAdmin || isSeller) && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.75,
                              mt: 0.75,
                              flexWrap: "wrap",
                            }}
                          >
                            <Chip
                              label={isAdmin ? "Admin" : "Seller"}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: "0.65rem",
                                fontWeight: 700,
                                bgcolor: "#6A1B1A",
                                color: "#FFF",
                              }}
                            />
                            {isSeller &&
                              auth.user?.sellerProfile?.storeName && (
                                <Typography
                                  variant="caption"
                                  fontWeight={700}
                                  color="#141414"
                                  noWrap
                                  sx={{ maxWidth: 130 }}
                                >
                                  {auth.user.sellerProfile.storeName}
                                </Typography>
                              )}
                          </Box>
                        )}
                      </Box>

                      <Divider sx={{ my: 0.5 }} />

                      <MenuItem
                        onClick={() => handleNavigate("/profile")}
                        sx={{ borderRadius: 1.5, py: 1 }}
                      >
                        <ListItemIcon>
                          <PersonOutlineIcon fontSize="small" />
                        </ListItemIcon>
                        Profile
                      </MenuItem>

                      {!isAdmin && (
                        <MenuItem
                          onClick={() => handleNavigate("/orders")}
                          sx={{ borderRadius: 1.5, py: 1 }}
                        >
                          <ListItemIcon>
                            <ReceiptLongOutlinedIcon fontSize="small" />
                          </ListItemIcon>
                          My Orders
                        </MenuItem>
                      )}

                      {/* SELLER MENU ITEMS */}
                      {isSeller && (
                        <Box>
                          <Divider sx={{ my: 0.5 }} />
                          <MenuItem
                            onClick={() => handleNavigate("/seller/dashboard")}
                            sx={{ borderRadius: 1.5, py: 1, fontWeight: 700 }}
                          >
                            <ListItemIcon>
                              <StorefrontOutlinedIcon
                                fontSize="small"
                                sx={{ color: "#6A1B1A" }}
                              />
                            </ListItemIcon>
                            Seller Studio
                          </MenuItem>
                          <MenuItem
                            onClick={() => handleNavigate("/product/add")}
                            sx={{ borderRadius: 1.5, py: 1 }}
                          >
                            <ListItemIcon>
                              <AddCircleOutlineIcon fontSize="small" />
                            </ListItemIcon>
                            Add Product
                          </MenuItem>
                          {auth.user?._id && (
                            <MenuItem
                              onClick={() =>
                                handleNavigate(`/store/${auth.user._id}`)
                              }
                              sx={{ borderRadius: 1.5, py: 1 }}
                            >
                              <ListItemIcon>
                                <OpenInNewIcon fontSize="small" />
                              </ListItemIcon>
                              Public Storefront
                            </MenuItem>
                          )}
                        </Box>
                      )}

                      {/* BUYER UPGRADE SHORTCUT */}
                      {role === "user" && (
                        <MenuItem
                          onClick={() => handleNavigate("/profile")}
                          sx={{
                            borderRadius: 1.5,
                            py: 1,
                            color: "#6A1B1A",
                            fontWeight: 700,
                          }}
                        >
                          <ListItemIcon>
                            <StorefrontOutlinedIcon
                              fontSize="small"
                              sx={{ color: "#6A1B1A" }}
                            />
                          </ListItemIcon>
                          Become a Seller
                        </MenuItem>
                      )}

                      {/* ADMIN MENU ITEMS */}
                      {isAdmin && (
                        <Box>
                          <MenuItem
                            onClick={() => handleNavigate("/admin/dashboard")}
                            sx={{ borderRadius: 1.5, py: 1 }}
                          >
                            <ListItemIcon>
                              <DashboardOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            Admin Dashboard
                          </MenuItem>
                          <MenuItem
                            onClick={() => handleNavigate("/product/add")}
                            sx={{ borderRadius: 1.5, py: 1 }}
                          >
                            <ListItemIcon>
                              <AddCircleOutlineIcon fontSize="small" />
                            </ListItemIcon>
                            Add Product
                          </MenuItem>
                        </Box>
                      )}

                      <Divider sx={{ my: 0.5 }} />

                      <MenuItem
                        onClick={handleLogout}
                        sx={{
                          borderRadius: 1.5,
                          py: 1,
                          color: "#D32F2F",
                        }}
                      >
                        <ListItemIcon>
                          <LogoutIcon fontSize="small" color="error" />
                        </ListItemIcon>
                        Logout
                      </MenuItem>
                    </Box>
                  ) : (
                    <Box>
                      <MenuItem
                        onClick={() => handleNavigate("/signIn")}
                        sx={{ borderRadius: 1.5, py: 1 }}
                      >
                        <ListItemIcon>
                          <LockOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        Login
                      </MenuItem>
                      <MenuItem
                        onClick={() => handleNavigate("/signUp")}
                        sx={{ borderRadius: 1.5, py: 1 }}
                      >
                        <ListItemIcon>
                          <PersonOutlineIcon fontSize="small" />
                        </ListItemIcon>
                        Create Account
                      </MenuItem>
                    </Box>
                  )}
                </Menu>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* --- MAIN PAGE CONTENT --- */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>

      {/* --- PRODUCTION FOOTER --- */}
      <Box
        component="footer"
        sx={{
          bgcolor: "#141414",
          color: "#B8B5AE",
          borderTop: "1px solid #262626",
          mt: "auto",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{ py: { xs: 5, md: 7 }, px: { xs: 2, sm: 3, md: 4 } }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "2fr 1fr 1fr 1.2fr",
              },
              gap: 4,
            }}
          >
            {/* Brand Column */}
            <Box>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: 1,
                    bgcolor: "#6A1B1A",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.95rem",
                  }}
                >
                  C
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#FFFFFF",
                    letterSpacing: "-0.02em",
                  }}
                >
                  CartHub
                </Typography>
              </Box>
              <Typography
                variant="body2"
                sx={{ maxWidth: 320, lineHeight: 1.7 }}
              >
                A curated multi-vendor marketplace connecting independent stores
                with shoppers across Nigeria—backed by transparent pricing and
                secure checkout.
              </Typography>
            </Box>

            {/* Shop Links */}
            <Box>
              <Typography
                variant="subtitle2"
                sx={{ color: "#FFFFFF", fontWeight: 700, mb: 2 }}
              >
                Shop
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                <Typography
                  variant="body2"
                  onClick={() => navigate("/")}
                  sx={{ cursor: "pointer", "&:hover": { color: "#FFFFFF" } }}
                >
                  All Products
                </Typography>
                <Typography
                  variant="body2"
                  onClick={() => navigate("/cart")}
                  sx={{ cursor: "pointer", "&:hover": { color: "#FFFFFF" } }}
                >
                  Shopping Bag
                </Typography>
              </Box>
            </Box>

            {/* Account & Sellers Links */}
            <Box>
              <Typography
                variant="subtitle2"
                sx={{ color: "#FFFFFF", fontWeight: 700, mb: 2 }}
              >
                Account & Sellers
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2 }}>
                <Typography
                  variant="body2"
                  onClick={() =>
                    navigate(auth.authenticate ? "/profile" : "/signIn")
                  }
                  sx={{ cursor: "pointer", "&:hover": { color: "#FFFFFF" } }}
                >
                  {auth.authenticate ? "My Profile" : "Sign In"}
                </Typography>
                <Typography
                  variant="body2"
                  onClick={() =>
                    navigate(auth.authenticate ? "/orders" : "/signUp")
                  }
                  sx={{ cursor: "pointer", "&:hover": { color: "#FFFFFF" } }}
                >
                  {auth.authenticate ? "Track Orders" : "Create Account"}
                </Typography>
                <Typography
                  variant="body2"
                  onClick={() =>
                    navigate(
                      isSeller
                        ? "/seller/dashboard"
                        : auth.authenticate
                          ? "/profile"
                          : "/signUp"
                    )
                  }
                  sx={{ cursor: "pointer", "&:hover": { color: "#FFFFFF" } }}
                >
                  {isSeller ? "Seller Studio" : "Sell on CartHub"}
                </Typography>
              </Box>
            </Box>

            {/* Trust Column */}
            <Box>
              <Typography
                variant="subtitle2"
                sx={{ color: "#FFFFFF", fontWeight: 700, mb: 2 }}
              >
                Secure Payments
              </Typography>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  px: 1.5,
                  py: 1,
                  borderRadius: 2,
                  bgcolor: "#1E1E1E",
                  border: "1px solid #2E2E2E",
                }}
              >
                <VerifiedUserOutlinedIcon
                  sx={{ color: "#4CAF50", fontSize: 18 }}
                />
                <Typography
                  variant="caption"
                  sx={{ color: "#E0DDD7", fontWeight: 600 }}
                >
                  Secured by Paystack
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor: "#262626", my: 4 }} />

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Typography variant="caption">
              © {new Date().getFullYear()} CartHub. All rights reserved.
            </Typography>
            <Typography variant="caption">
              Built for fast, seamless shopping.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;