import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Paper,
  Divider,
  Chip,
  Container,
  IconButton,
  Skeleton,
  Breadcrumbs,
  Link,
  Stack,
} from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import Layout from "../../components/layout";
import { addToCart } from "../../actions/cart.Action";
import { getProductDetails } from "../../actions/product.Action";

const ProductDetails = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux State
  const product = useSelector((state) => state.product.productDetails);
  const loading = useSelector((state) => state.product.loading);
  const auth = useSelector((state) => state.auth);

  const isAdmin = auth.user?.role === "admin";
  const sellerId = product?.seller?._id || product?.seller;
  const isOwner =
    Boolean(auth.user?._id) &&
    Boolean(sellerId) &&
    String(sellerId) === String(auth.user._id);
  const canManageProduct = isAdmin || isOwner;

  const [activeImage, setActiveImage] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (productId) {
      dispatch(getProductDetails(productId));
      setQty(1);
    }
  }, [dispatch, productId]);

  useEffect(() => {
    if (product) {
      if (product.images && product.images.length > 0) {
        setActiveImage(product.images[0].img);
      } else if (product.image) {
        setActiveImage(product.image);
      } else {
        setActiveImage("");
      }
    }
  }, [product]);

  // --- LOADING SKELETON ---
  if (loading) {
    return (
      <Layout>
        <Box sx={{ bgcolor: "#FAF9F6", minHeight: "85vh", py: { xs: 3, md: 5 } }}>
          <Container maxWidth="lg">
            <Skeleton width={220} height={28} sx={{ mb: 3 }} />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: { xs: 3, md: 6 },
              }}
            >
              <Skeleton
                variant="rectangular"
                sx={{
                  width: "100%",
                  height: { xs: 320, md: 460 },
                  borderRadius: 3,
                }}
              />
              <Box>
                <Skeleton width="30%" height={24} sx={{ mb: 1 }} />
                <Skeleton width="80%" height={44} sx={{ mb: 2 }} />
                <Skeleton width="40%" height={38} sx={{ mb: 3 }} />
                <Skeleton width="100%" height={110} sx={{ mb: 3 }} />
                <Skeleton width="100%" height={52} sx={{ borderRadius: 2 }} />
              </Box>
            </Box>
          </Container>
        </Box>
      </Layout>
    );
  }

  // --- NOT FOUND STATE ---
  if (!product || !product._id) {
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
              p: 5,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #EAE8E3",
              maxWidth: 420,
            }}
          >
            <Typography
              variant="h5"
              fontWeight={800}
              color="#141414"
              gutterBottom
            >
              Product Not Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              This item may have been removed or the link is no longer active.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/")}
              sx={{ bgcolor: "#6A1B1A", fontWeight: 700 }}
            >
              Return to Store
            </Button>
          </Paper>
        </Box>
      </Layout>
    );
  }

  const categoryLabel =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  const storeName =
    product.seller?.sellerProfile?.storeName || product.seller?.name;

  const stockCount = product.quantity;
  const isOutOfStock = stockCount !== undefined && stockCount <= 0;
  const maxQty = stockCount !== undefined && stockCount > 0 ? stockCount : 99;

  const hasOffer = Number(product.offer) > 0;
  const originalPrice = hasOffer
    ? Math.round(product.price / (1 - Number(product.offer) / 100))
    : null;

  const allImages =
    product.images && product.images.length > 0
      ? product.images.map((i) => i.img)
      : product.image
      ? [product.image]
      : [];

  const handleDecreaseQty = () => {
    setQty((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleIncreaseQty = () => {
    setQty((prev) => (prev < maxQty ? prev + 1 : prev));
  };

  const handleAddToCart = (redirectToCheckout = false) => {
    if (canManageProduct || isOutOfStock) return;

    const item = {
      _id: product._id,
      name: product.name,
      price: product.price,
      image: activeImage,
    };
    dispatch(addToCart(item, qty));
    navigate(redirectToCheckout ? "/checkout" : "/cart");
  };

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "88vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* TOP NAVIGATION & BREADCRUMBS */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1.5,
              mb: { xs: 2.5, md: 4 },
            }}
          >
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/")}
              sx={{
                color: "#141414",
                fontWeight: 600,
                px: 1,
                "&:hover": { bgcolor: "#EFECE6" },
              }}
            >
              Back to Store
            </Button>

            <Breadcrumbs
              aria-label="breadcrumb"
              sx={{
                display: { xs: "none", sm: "flex" },
                fontSize: "0.82rem",
              }}
            >
              <Link
                underline="hover"
                color="inherit"
                sx={{ cursor: "pointer" }}
                onClick={() => navigate("/")}
              >
                Home
              </Link>
              {categoryLabel && (
                <Typography
                  color="text.secondary"
                  sx={{ fontSize: "0.82rem", textTransform: "capitalize" }}
                >
                  {categoryLabel}
                </Typography>
              )}
              <Typography
                color="text.primary"
                fontWeight={600}
                sx={{
                  fontSize: "0.82rem",
                  maxWidth: 220,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {product.name}
              </Typography>
            </Breadcrumbs>
          </Box>

          {/* MAIN PRODUCT SHOWCASE */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 4, md: 5 },
              borderRadius: 4,
              bgcolor: "#FFFFFF",
              border: "1px solid #EAE8E3",
            }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: { xs: 4, md: 6 },
              }}
            >
              {/* LEFT COLUMN: IMAGE GALLERY */}
              <Box>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1 / 1",
                    maxHeight: { xs: 360, md: 480 },
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    border: "1px solid #EAE8E3",
                    borderRadius: 3,
                    bgcolor: "#F7F6F2",
                    overflow: "hidden",
                    p: 3,
                    mb: 2,
                  }}
                >
                  {isOutOfStock ? (
                    <Chip
                      label="Sold Out"
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 14,
                        left: 14,
                        bgcolor: "#141414",
                        color: "#FFFFFF",
                        fontWeight: 700,
                      }}
                    />
                  ) : hasOffer ? (
                    <Chip
                      label={`Save ${product.offer}%`}
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 14,
                        left: 14,
                        bgcolor: "#6A1B1A",
                        color: "#FFFFFF",
                        fontWeight: 700,
                      }}
                    />
                  ) : null}

                  <Box
                    component="img"
                    src={
                      activeImage ||
                      "https://via.placeholder.com/450?text=No+Image"
                    }
                    alt={product.name}
                    sx={{
                      maxHeight: "92%",
                      maxWidth: "92%",
                      objectFit: "contain",
                      transition: "all 0.25s ease",
                      filter: isOutOfStock
                        ? "grayscale(50%) opacity(0.75)"
                        : "none",
                    }}
                  />
                </Box>

                {/* THUMBNAIL STRIP */}
                {allImages.length > 1 && (
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      overflowX: "auto",
                      py: 0.5,
                    }}
                  >
                    {allImages.map((imgUrl, index) => {
                      const isSelected = activeImage === imgUrl;
                      return (
                        <Box
                          key={index}
                          onClick={() => setActiveImage(imgUrl)}
                          sx={{
                            width: 72,
                            height: 72,
                            flexShrink: 0,
                            border: isSelected
                              ? "2px solid #6A1B1A"
                              : "1px solid #EAE8E3",
                            borderRadius: 2,
                            bgcolor: "#F7F6F2",
                            p: 0.5,
                            cursor: "pointer",
                            overflow: "hidden",
                            opacity: isSelected ? 1 : 0.65,
                            transition: "all 0.2s ease",
                            "&:hover": { opacity: 1 },
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt={`Thumbnail ${index + 1}`}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>

              {/* RIGHT COLUMN: PRODUCT DETAILS & PURCHASE FLOW */}
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                {/* Category & Stock Status Row */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 1.5,
                  }}
                >
                  {categoryLabel ? (
                    <Typography
                      variant="overline"
                      sx={{
                        color: "#6A1B1A",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        lineHeight: 1,
                      }}
                    >
                      {categoryLabel}
                    </Typography>
                  ) : (
                    <Box />
                  )}

                  {stockCount !== undefined && (
                    <Chip
                      icon={
                        !isOutOfStock ? (
                          <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                        ) : undefined
                      }
                      label={
                        isOutOfStock
                          ? "Out of Stock"
                          : stockCount <= 5
                          ? `Only ${stockCount} left`
                          : "In Stock"
                      }
                      size="small"
                      sx={{
                        bgcolor: isOutOfStock
                          ? "#F5F5F5"
                          : stockCount <= 5
                          ? "#FFF4E5"
                          : "#EDF7ED",
                        color: isOutOfStock
                          ? "#757575"
                          : stockCount <= 5
                          ? "#B76E00"
                          : "#1E4620",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                      }}
                    />
                  )}
                </Box>

                {/* Product Title */}
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#141414",
                    fontSize: { xs: "1.6rem", md: "2.1rem" },
                    lineHeight: 1.2,
                    mb: 1.5,
                  }}
                >
                  {product.name}
                </Typography>

                {/* VENDOR STOREFRONT LINK */}
                {storeName && sellerId && (
                  <Box
                    onClick={() => navigate(`/store/${sellerId}`)}
                    sx={{
                      alignSelf: "flex-start",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1,
                      px: 1.5,
                      py: 0.65,
                      mb: 2.5,
                      borderRadius: 2,
                      bgcolor: "#FAF9F6",
                      border: "1px solid #EAE8E3",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#6A1B1A",
                        bgcolor: "rgba(106, 27, 26, 0.03)",
                      },
                    }}
                  >
                    <StorefrontOutlinedIcon
                      sx={{ fontSize: 16, color: "#6A1B1A" }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Sold by{" "}
                      <Box
                        component="span"
                        sx={{
                          fontWeight: 800,
                          color: "#141414",
                          textDecoration: "underline",
                        }}
                      >
                        {storeName}
                      </Box>
                    </Typography>
                  </Box>
                )}

                {/* Price Display */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 1.5,
                    mb: 3,
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      color: "#6A1B1A",
                      fontWeight: 800,
                      fontSize: { xs: "1.55rem", md: "1.9rem" },
                    }}
                  >
                    ₦{Number(product.price || 0).toLocaleString()}
                  </Typography>
                  {originalPrice && (
                    <Typography
                      variant="h6"
                      sx={{
                        color: "#999",
                        textDecoration: "line-through",
                        fontWeight: 500,
                      }}
                    >
                      ₦{originalPrice.toLocaleString()}
                    </Typography>
                  )}
                </Box>

                <Divider sx={{ mb: 3 }} />

                {/* Product Description */}
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 700,
                      color: "#141414",
                      mb: 1,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      fontSize: "0.75rem",
                    }}
                  >
                    Description
                  </Typography>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                      lineHeight: 1.75,
                      whiteSpace: "pre-line",
                      fontSize: "0.95rem",
                    }}
                  >
                    {product.description ||
                      "No description available for this item."}
                  </Typography>
                </Box>

                {/* QUANTITY + ADD TO CART ACTIONS */}
                <Box sx={{ mt: "auto" }}>
                  {!canManageProduct ? (
                    <Stack spacing={2}>
                      {/* Quantity Selector */}
                      {!isOutOfStock && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            color="#141414"
                          >
                            Quantity
                          </Typography>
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
                              onClick={handleDecreaseQty}
                              disabled={qty <= 1}
                              sx={{ borderRadius: 1.5, p: 1 }}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <Typography
                              sx={{
                                px: 2.5,
                                fontWeight: 700,
                                fontSize: "0.95rem",
                                minWidth: 36,
                                textAlign: "center",
                              }}
                            >
                              {qty}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={handleIncreaseQty}
                              disabled={qty >= maxQty}
                              sx={{ borderRadius: 1.5, p: 1 }}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                      )}

                      {/* Primary & Secondary CTAs */}
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          gap: 1.5,
                        }}
                      >
                        <Button
                          variant="contained"
                          size="large"
                          fullWidth
                          disabled={isOutOfStock}
                          startIcon={<ShoppingBagOutlinedIcon />}
                          onClick={() => handleAddToCart(false)}
                          sx={{
                            bgcolor: "#6A1B1A",
                            py: 1.6,
                            fontWeight: 700,
                            fontSize: "0.95rem",
                            borderRadius: 2.5,
                            "&:hover": { bgcolor: "#4A100F" },
                          }}
                        >
                          {isOutOfStock ? "Out of Stock" : "Add to Bag"}
                        </Button>

                        {!isOutOfStock && (
                          <Button
                            variant="outlined"
                            size="large"
                            fullWidth
                            onClick={() => handleAddToCart(true)}
                            sx={{
                              borderColor: "#141414",
                              color: "#141414",
                              py: 1.6,
                              fontWeight: 700,
                              fontSize: "0.95rem",
                              borderRadius: 2.5,
                              "&:hover": {
                                borderColor: "#6A1B1A",
                                color: "#6A1B1A",
                                bgcolor: "rgba(106, 27, 26, 0.04)",
                              },
                            }}
                          >
                            Buy Now
                          </Button>
                        )}
                      </Box>
                    </Stack>
                  ) : (
                    /* OWNER / ADMIN ACTION: DIRECT EDIT */
                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      startIcon={<EditOutlinedIcon />}
                      onClick={() => navigate(`/product/edit/${product._id}`)}
                      sx={{
                        bgcolor: "#141414",
                        color: "#FFFFFF",
                        py: 1.6,
                        fontWeight: 700,
                        borderRadius: 2.5,
                        "&:hover": { bgcolor: "#333333" },
                      }}
                    >
                      Edit Product Details
                    </Button>
                  )}

                  {/* FULFILLMENT & PAYMENT ASSURANCES */}
                  <Box
                    sx={{
                      mt: 3,
                      pt: 2.5,
                      borderTop: "1px solid #F0EEE9",
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <LocalShippingOutlinedIcon
                        sx={{ fontSize: 19, color: "#6A1B1A" }}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={500}
                      >
                        Fast nationwide dispatch
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <VerifiedUserOutlinedIcon
                        sx={{ fontSize: 19, color: "#6A1B1A" }}
                      />
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={500}
                      >
                        Secure Paystack & COD options
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Layout>
  );
};

export default ProductDetails;