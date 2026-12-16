import React, { useEffect } from "react";
import {
  Box,
  Typography,
  IconButton,
  Button,
  CircularProgress,
  Grid,
  Paper,
  Divider,
  Container,
  Stack,
  Chip,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  decrementQuantity,
  getCartItems,
  incrementQuantity,
  removeCartItem,
} from "../../actions/cart.Action";
import Layout from "../../components/layout";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems, loading } = useSelector((state) => state.cart);
  const auth = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getCartItems());
  }, [dispatch]);

  // --- DATA ADAPTER (Preserves existing backend & local cart shapes) ---
  const getProductData = (item) => {
    if (item.productId && typeof item.productId === "object") {
      const p = item.productId;
      return {
        _id: p._id,
        name: p.name,
        price: p.price,
        image:
          (p.images && p.images.length > 0 ? p.images[0].img : null) ||
          p.image ||
          "",
        quantity: item.quantity,
        isValid: true,
      };
    }
    const localProduct = item.product || item;
    if (localProduct && localProduct.name) {
      return {
        _id: localProduct._id,
        name: localProduct.name,
        price: localProduct.price,
        image:
          (localProduct.images && localProduct.images.length > 0
            ? localProduct.images[0].img
            : null) ||
          localProduct.image ||
          localProduct.img ||
          "",
        quantity: item.quantity || localProduct.qty || 1,
        isValid: true,
      };
    }
    return {
      _id: item._id || Math.random(),
      name: "Unavailable Product",
      price: 0,
      image: "",
      quantity: item.quantity || 1,
      isValid: false,
    };
  };

  const totalAmount =
    cartItems && Array.isArray(cartItems)
      ? cartItems.reduce((total, item) => {
          const data = getProductData(item);
          return total + Number(data.price) * Number(data.quantity);
        }, 0)
      : 0;

  const totalUnits =
    cartItems && Array.isArray(cartItems)
      ? cartItems.reduce((sum, item) => sum + Number(getProductData(item).quantity), 0)
      : 0;

  const onCheckoutClick = () => {
    if (auth.authenticate) {
      navigate("/checkout");
    } else {
      navigate("/signin", { state: { from: "/checkout" } });
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            height: "80vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress sx={{ color: "#6A1B1A" }} />
          <Typography variant="body2" color="text.secondary">
            Loading your shopping bag...
          </Typography>
        </Box>
      </Layout>
    );
  }

  // --- EMPTY STATE ---
  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            minHeight: "80vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, sm: 6 },
              textAlign: "center",
              borderRadius: 4,
              bgcolor: "#FFFFFF",
              border: "1px solid #EAE8E3",
              maxWidth: 460,
              width: "100%",
            }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                bgcolor: "#F7F6F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2.5,
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: 36, color: "#6A1B1A" }} />
            </Box>
            <Typography
              variant="h5"
              fontWeight={800}
              color="#141414"
              gutterBottom
            >
              Your bag is empty
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3.5, lineHeight: 1.6 }}
            >
              Explore our latest collection and add your favorite essentials to
              get started.
            </Typography>
            <Button
              onClick={() => navigate("/")}
              variant="contained"
              size="large"
              sx={{
                bgcolor: "#6A1B1A",
                px: 4,
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              Explore Products
            </Button>
          </Paper>
        </Box>
      </Layout>
    );
  }

  // --- MAIN CONTENT ---
  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "88vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* PAGE HEADER */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              mb: 4,
            }}
          >
            <Box>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate("/")}
                sx={{
                  color: "#666",
                  px: 0,
                  mb: 0.5,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "transparent", color: "#141414" },
                }}
              >
                Continue Shopping
              </Button>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#141414",
                    fontSize: { xs: "1.6rem", md: "2rem" },
                  }}
                >
                  Shopping Bag
                </Typography>
                <Chip
                  label={`${totalUnits} ${totalUnits === 1 ? "item" : "items"}`}
                  size="small"
                  sx={{
                    bgcolor: "#EFECE6",
                    color: "#141414",
                    fontWeight: 700,
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Grid container spacing={4}>
            {/* LEFT COLUMN: CART LINE ITEMS */}
            <Grid item xs={12} md={8}>
              <Stack spacing={2}>
                {cartItems.map((item, index) => {
                  const data = getProductData(item);
                  const lineTotal = Number(data.price) * Number(data.quantity);

                  return (
                    <Paper
                      key={data._id || index}
                      elevation={0}
                      sx={{
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: 3,
                        bgcolor: "#FFFFFF",
                        border: "1px solid #EAE8E3",
                        transition: "border-color 0.2s ease",
                        "&:hover": { borderColor: "#D0CCC3" },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "stretch", sm: "center" },
                          gap: { xs: 2, sm: 3 },
                        }}
                      >
                        {/* Product Thumbnail */}
                        <Box
                          onClick={() =>
                            data.isValid && navigate(`/product/${data._id}`)
                          }
                          sx={{
                            width: { xs: "100%", sm: 112 },
                            height: { xs: 140, sm: 112 },
                            flexShrink: 0,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            bgcolor: "#F7F6F2",
                            borderRadius: 2.5,
                            border: "1px solid #EFECE6",
                            p: 1.5,
                            cursor: data.isValid ? "pointer" : "default",
                          }}
                        >
                          <img
                            src={
                              data.image ||
                              "https://via.placeholder.com/150?text=No+Image"
                            }
                            alt={data.name}
                            style={{
                              maxWidth: "90%",
                              maxHeight: "90%",
                              objectFit: "contain",
                            }}
                          />
                        </Box>

                        {/* Product Info + Controls */}
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            gap: 1.5,
                          }}
                        >
                          {/* Top Row: Name & Line Subtotal */}
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: 2,
                            }}
                          >
                            <Box>
                              <Typography
                                variant="subtitle1"
                                onClick={() =>
                                  data.isValid &&
                                  navigate(`/product/${data._id}`)
                                }
                                sx={{
                                  fontWeight: 700,
                                  color: "#141414",
                                  lineHeight: 1.35,
                                  cursor: data.isValid ? "pointer" : "default",
                                  "&:hover": {
                                    color: data.isValid ? "#6A1B1A" : "#141414",
                                  },
                                }}
                              >
                                {data.name}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 0.3 }}
                              >
                                ₦{Number(data.price).toLocaleString()} each
                              </Typography>
                            </Box>

                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: 800,
                                color: "#6A1B1A",
                                whiteSpace: "nowrap",
                              }}
                            >
                              ₦{lineTotal.toLocaleString()}
                            </Typography>
                          </Box>

                          {/* Bottom Row: Quantity Stepper & Remove */}
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              pt: 1,
                              borderTop: "1px solid #F4F2ED",
                            }}
                          >
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                border: "1px solid #D0CCC3",
                                borderRadius: 2,
                                bgcolor: "#FAF9F6",
                              }}
                            >
                              <IconButton
                                size="small"
                                disabled={data.quantity <= 1}
                                onClick={() =>
                                  dispatch(decrementQuantity(data._id))
                                }
                                sx={{ p: 0.7 }}
                              >
                                <RemoveIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              <Typography
                                sx={{
                                  px: 2,
                                  fontWeight: 700,
                                  fontSize: "0.9rem",
                                  minWidth: 32,
                                  textAlign: "center",
                                }}
                              >
                                {data.quantity}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  dispatch(incrementQuantity(data._id))
                                }
                                sx={{ p: 0.7 }}
                              >
                                <AddIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Box>

                            <Button
                              startIcon={<DeleteOutlineIcon fontSize="small" />}
                              size="small"
                              onClick={() =>
                                dispatch(
                                  removeCartItem({ productId: data._id })
                                )
                              }
                              sx={{
                                color: "#777",
                                fontWeight: 600,
                                fontSize: "0.82rem",
                                "&:hover": {
                                  color: "#D32F2F",
                                  bgcolor: "rgba(211, 47, 47, 0.06)",
                                },
                              }}
                            >
                              Remove
                            </Button>
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  );
                })}
              </Stack>
            </Grid>

            {/* RIGHT COLUMN: ORDER SUMMARY */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3,
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EAE8E3",
                  position: "sticky",
                  top: 96,
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="#141414"
                  gutterBottom
                >
                  Order Summary
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Stack spacing={1.5} sx={{ mb: 2.5 }}>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Subtotal ({totalUnits}{" "}
                      {totalUnits === 1 ? "item" : "items"})
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="#141414">
                      ₦{totalAmount.toLocaleString()}
                    </Typography>
                  </Box>

                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Delivery Fee
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontStyle: "italic" }}
                    >
                      Calculated at checkout
                    </Typography>
                  </Box>
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    mb: 3,
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={700} color="#141414">
                    Estimated Total
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight={800}
                    color="#6A1B1A"
                  >
                    ₦{totalAmount.toLocaleString()}
                  </Typography>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={onCheckoutClick}
                  sx={{
                    bgcolor: "#6A1B1A",
                    py: 1.6,
                    borderRadius: 2.5,
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    "&:hover": { bgcolor: "#4A100F" },
                  }}
                >
                  {auth.authenticate
                    ? "Proceed to Checkout"
                    : "Sign In to Checkout"}
                </Button>

                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 0.75,
                    color: "text.secondary",
                  }}
                >
                  <LockOutlinedIcon sx={{ fontSize: 15 }} />
                  <Typography variant="caption">
                    Encrypted checkout powered by Paystack
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Layout>
  );
};

export default Cart;