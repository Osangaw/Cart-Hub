import React, { useState } from "react";
import {
  Box,
  Card,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../../actions/cart.Action";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import CheckIcon from "@mui/icons-material/Check";

const ProductCard = ({ productItem, isAdmin, onDelete }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);

  const displayImage =
    (productItem.images && productItem.images.length > 0
      ? productItem.images[0].img
      : null) ||
    productItem.image ||
    "https://via.placeholder.com/300?text=No+Image";

  const categoryLabel =
    typeof productItem.category === "string"
      ? productItem.category
      : productItem.category?.name || "";

  const sellerId = productItem.seller?._id || productItem.seller;
  const storeName =
    productItem.seller?.sellerProfile?.storeName ||
    productItem.seller?.name ||
    "";

  const isOutOfStock =
    productItem.quantity !== undefined && productItem.quantity <= 0;

  const hasOffer = Number(productItem.offer) > 0;
  const originalPrice = hasOffer
    ? Math.round(productItem.price / (1 - Number(productItem.offer) / 100))
    : null;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    dispatch(
      addToCart(
        {
          _id: productItem._id,
          name: productItem.name,
          price: productItem.price,
          image: displayImage,
        },
        1
      )
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleOpenStore = (e) => {
    e.stopPropagation();
    if (sellerId) {
      navigate(`/store/${sellerId}`);
    }
  };

  return (
    <Card
      elevation={0}
      onClick={() => navigate(`/product/${productItem._id}`)}
      sx={{
        position: "relative",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        borderRadius: 3,
        bgcolor: "#FFFFFF",
        border: "1px solid #EAE8E3",
        overflow: "hidden",
        cursor: "pointer",
        transition: "all 0.28s cubic-bezier(0.25, 0.8, 0.25, 1)",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: "#D0CCC3",
          boxShadow: "0 14px 28px rgba(20, 20, 20, 0.07)",
          "& .product-img": {
            transform: "scale(1.06)",
          },
          "& .quick-add-btn": {
            opacity: 1,
            transform: "translateY(0)",
          },
        },
      }}
    >
      {/* IMAGE CONTAINER */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          bgcolor: "#F7F6F2",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
          overflow: "hidden",
        }}
      >
        {/* Status / Discount Badge */}
        {isOutOfStock ? (
          <Chip
            label="Sold Out"
            size="small"
            sx={{
              position: "absolute",
              top: 10,
              left: 10,
              zIndex: 2,
              bgcolor: "#141414",
              color: "#FFF",
              fontWeight: 700,
              fontSize: "0.7rem",
              height: 22,
            }}
          />
        ) : hasOffer ? (
          <Chip
            label={`-${productItem.offer}%`}
            size="small"
            sx={{
              position: "absolute",
              top: 10,
              left: 10,
              zIndex: 2,
              bgcolor: "#6A1B1A",
              color: "#FFF",
              fontWeight: 700,
              fontSize: "0.7rem",
              height: 22,
            }}
          />
        ) : null}

        {/* Quick Add Button (Desktop Hover Overlay for Shoppers) */}
        {!isAdmin && !isOutOfStock && (
          <Button
            className="quick-add-btn"
            size="small"
            variant="contained"
            startIcon={
              added ? (
                <CheckIcon sx={{ fontSize: 15 }} />
              ) : (
                <AddShoppingCartIcon sx={{ fontSize: 15 }} />
              )
            }
            onClick={handleQuickAdd}
            sx={{
              position: "absolute",
              bottom: 10,
              left: 10,
              right: 10,
              zIndex: 2,
              bgcolor: added ? "#2E7D32" : "rgba(20, 20, 20, 0.92)",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.75rem",
              py: 0.7,
              borderRadius: 2,
              backdropFilter: "blur(6px)",
              display: { xs: "none", md: "flex" },
              opacity: added ? 1 : 0,
              transform: added ? "translateY(0)" : "translateY(8px)",
              transition: "all 0.22s ease",
              "&:hover": {
                bgcolor: added ? "#2E7D32" : "#6A1B1A",
              },
            }}
          >
            {added ? "Added to Bag" : "Quick Add"}
          </Button>
        )}

        <Box
          component="img"
          className="product-img"
          src={displayImage}
          alt={productItem.name}
          loading="lazy"
          sx={{
            maxWidth: "88%",
            maxHeight: "88%",
            objectFit: "contain",
            transition: "transform 0.35s ease",
            filter: isOutOfStock ? "grayscale(60%) opacity(0.75)" : "none",
          }}
        />
      </Box>

      {/* PRODUCT INFO */}
      <Box
        sx={{
          p: { xs: 1.5, md: 2 },
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          justifyContent: "space-between",
        }}
      >
        <Box>
          {categoryLabel && (
            <Typography
              variant="caption"
              sx={{
                color: "#888",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                fontSize: "0.68rem",
                display: "block",
                mb: 0.4,
              }}
            >
              {categoryLabel}
            </Typography>
          )}

          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              color: "#141414",
              fontSize: { xs: "0.875rem", md: "0.95rem" },
              lineHeight: 1.35,
              mb: 0.6,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "2.7em",
            }}
          >
            {productItem.name}
          </Typography>

          {/* VENDOR STORE ATTRIBUTION */}
          {storeName && sellerId && (
            <Box
              onClick={handleOpenStore}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                mb: 1,
                maxWidth: "100%",
                color: "text.secondary",
                "&:hover": {
                  color: "#6A1B1A",
                  textDecoration: "underline",
                },
              }}
            >
              <StorefrontOutlinedIcon
                sx={{ fontSize: 13, color: "#6A1B1A", flexShrink: 0 }}
              />
              <Typography
                variant="caption"
                noWrap
                sx={{ fontSize: "0.73rem", fontWeight: 600 }}
              >
                {storeName}
              </Typography>
            </Box>
          )}
        </Box>

        <Box>
          {/* Price Row + Mobile Add Icon */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                gap: 0.8,
                flexWrap: "wrap",
              }}
            >
              <Typography
                sx={{
                  color: "#6A1B1A",
                  fontWeight: 800,
                  fontSize: { xs: "0.95rem", md: "1.08rem" },
                  letterSpacing: "-0.01em",
                }}
              >
                ₦{Number(productItem.price || 0).toLocaleString()}
              </Typography>
              {originalPrice && (
                <Typography
                  variant="caption"
                  sx={{
                    color: "#999",
                    textDecoration: "line-through",
                    fontSize: "0.75rem",
                  }}
                >
                  ₦{originalPrice.toLocaleString()}
                </Typography>
              )}
            </Box>

            {/* Compact Mobile Add-to-Bag Button */}
            {!isAdmin && !isOutOfStock && (
              <IconButton
                size="small"
                onClick={handleQuickAdd}
                sx={{
                  display: { xs: "inline-flex", md: "none" },
                  bgcolor: added ? "#2E7D32" : "#F4F2ED",
                  color: added ? "#FFF" : "#141414",
                  width: 30,
                  height: 30,
                  "&:hover": { bgcolor: "#6A1B1A", color: "#FFF" },
                }}
              >
                {added ? (
                  <CheckIcon sx={{ fontSize: 15 }} />
                ) : (
                  <AddShoppingCartIcon sx={{ fontSize: 15 }} />
                )}
              </IconButton>
            )}
          </Box>

          {/* OWNER / ADMIN CONTROLS */}
          {isAdmin && (
            <Box
              onClick={(e) => e.stopPropagation()}
              sx={{
                mt: 1.5,
                pt: 1,
                borderTop: "1px solid #F0EEE9",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
              >
                Manage
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5 }}>
                <Tooltip title="Edit Product">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/product/edit/${productItem._id}`)}
                    sx={{
                      bgcolor: "#F5F5F5",
                      color: "#141414",
                      "&:hover": { bgcolor: "#E0E0E0" },
                    }}
                  >
                    <EditOutlinedIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete Product">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => onDelete(productItem._id)}
                    sx={{
                      bgcolor: "#FFF0F0",
                      "&:hover": { bgcolor: "#FFE0E0" },
                    }}
                  >
                    <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Card>
  );
};

export default ProductCard;