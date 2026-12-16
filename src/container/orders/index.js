import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Container,
  Chip,
  Divider,
  Button,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Stack,
  IconButton,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { getOrders, cancelOrder } from "../../actions/order.Action";
import Layout from "../../components/layout";
import { useNavigate } from "react-router-dom";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";

const STATUS_BADGE = {
  ordered: { bg: "#FFF4E5", color: "#B76E00", label: "Ordered" },
  packed: { bg: "#E8F4FD", color: "#0B6BCB", label: "Packed" },
  shipped: { bg: "#F3E8FF", color: "#6B21A8", label: "Shipped" },
  delivered: { bg: "#EDF7ED", color: "#1E4620", label: "Delivered" },
  cancelled: { bg: "#FDECEC", color: "#B42318", label: "Cancelled" },
};

const OrderPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const orderState = useSelector((state) => state.order);
  const { orders = [], loading } = orderState;

  const [openDetails, setOpenDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterTab, setFilterTab] = useState("all");

  useEffect(() => {
    dispatch(getOrders());
  }, [dispatch]);

  const getCurrentStage = (statusArray = []) => {
    const isCancelled = statusArray.find(
      (s) => s.type === "cancelled" && s.isCompleted
    );
    if (isCancelled) return "cancelled";

    let current = "ordered";
    statusArray.forEach((step) => {
      if (step.isCompleted) {
        current = step.type;
      }
    });
    return current;
  };

  const getActiveStep = (statusArray = []) => {
    let activeStep = 0;
    statusArray.forEach((step, index) => {
      if (step.isCompleted) {
        activeStep = index + 1;
      }
    });
    return activeStep;
  };

  const canCancel = (order) => {
    const statusArray = order?.orderStatus || [];
    const isShipped = statusArray.find(
      (s) => (s.type === "shipped" || s.type === "delivered") && s.isCompleted
    );
    const isCancelled = statusArray.find(
      (s) => s.type === "cancelled" && s.isCompleted
    );
    const anyItemShipped = (order?.items || []).some(
      (i) => i.itemStatus === "shipped" || i.itemStatus === "delivered"
    );
    return !isShipped && !isCancelled && !anyItemShipped;
  };

  const onCancelOrder = (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      dispatch(cancelOrder({ orderId }));
      setOpenDetails(false);
    }
  };

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setOpenDetails(true);
  };

  const handleCloseDetails = () => {
    setOpenDetails(false);
    setSelectedOrder(null);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const stage = getCurrentStage(order.orderStatus);
      if (filterTab === "all") return true;
      if (filterTab === "active")
        return stage !== "delivered" && stage !== "cancelled";
      if (filterTab === "delivered") return stage === "delivered";
      if (filterTab === "cancelled") return stage === "cancelled";
      return true;
    });
  }, [orders, filterTab]);

  const steps = ["Ordered", "Packed", "Shipped", "Delivered"];

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getProductThumb = (productObj) =>
    (productObj?.images && productObj.images.length > 0
      ? productObj.images[0].img
      : null) ||
    productObj?.image ||
    "https://via.placeholder.com/80?text=Item";

  const getSellerInfo = (sellerObj) => {
    if (!sellerObj) return null;
    const id = sellerObj._id || (typeof sellerObj === "string" ? sellerObj : null);
    const name = sellerObj.sellerProfile?.storeName || sellerObj.name || "";
    return id && name ? { id, name } : null;
  };

  if (loading) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            minHeight: "80vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress sx={{ color: "#6A1B1A" }} />
          <Typography variant="body2" color="text.secondary">
            Loading your order history...
          </Typography>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "88vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="md">
          {/* PAGE HEADER */}
          <Box sx={{ mb: 3.5 }}>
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
              Back to Store
            </Button>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#141414",
                    fontSize: { xs: "1.6rem", md: "2rem" },
                  }}
                >
                  My Orders
                </Typography>
                {orders.length > 0 && (
                  <Chip
                    label={orders.length}
                    size="small"
                    sx={{
                      bgcolor: "#EFECE6",
                      color: "#141414",
                      fontWeight: 700,
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* FILTER TABS (Only when user has orders) */}
          {orders.length > 0 && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                overflowX: "auto",
                pb: 2,
                mb: 1.5,
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              {[
                { key: "all", label: "All Orders" },
                { key: "active", label: "In Progress" },
                { key: "delivered", label: "Delivered" },
                { key: "cancelled", label: "Cancelled" },
              ].map((tab) => {
                const active = filterTab === tab.key;
                return (
                  <Chip
                    key={tab.key}
                    label={tab.label}
                    onClick={() => setFilterTab(tab.key)}
                    sx={{
                      height: 36,
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      borderRadius: 2,
                      bgcolor: active ? "#6A1B1A" : "#FFFFFF",
                      color: active ? "#FFFFFF" : "#141414",
                      border: active
                        ? "1px solid #6A1B1A"
                        : "1px solid #E0DDD7",
                      "&:hover": {
                        bgcolor: active ? "#4A100F" : "#F2EFE9",
                      },
                    }}
                  />
                );
              })}
            </Box>
          )}

          {/* EMPTY STATE */}
          {orders.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                textAlign: "center",
                mt: 4,
                p: { xs: 4, sm: 6 },
                bgcolor: "#FFFFFF",
                borderRadius: 4,
                border: "1px solid #EAE8E3",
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
                <ShoppingBagOutlinedIcon
                  sx={{ fontSize: 36, color: "#6A1B1A" }}
                />
              </Box>
              <Typography
                variant="h5"
                fontWeight={800}
                color="#141414"
                gutterBottom
              >
                No orders yet
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ maxWidth: 380, mx: "auto", mb: 3.5, lineHeight: 1.6 }}
              >
                Once you place an order, you can track its delivery progress and
                view digital receipts right here.
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate("/")}
                sx={{
                  bgcolor: "#6A1B1A",
                  px: 4,
                  py: 1.5,
                  borderRadius: 2.5,
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#4A100F" },
                }}
              >
                Start Shopping
              </Button>
            </Paper>
          ) : filteredOrders.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                textAlign: "center",
                p: 5,
                bgcolor: "#FFFFFF",
                borderRadius: 3.5,
                border: "1px solid #EAE8E3",
              }}
            >
              <Typography variant="subtitle1" fontWeight={700} color="#141414">
                No orders in this category
              </Typography>
              <Button
                size="small"
                onClick={() => setFilterTab("all")}
                sx={{ mt: 1.5, color: "#6A1B1A", fontWeight: 700 }}
              >
                Show All Orders
              </Button>
            </Paper>
          ) : (
            /* ORDER LIST */
            <Stack spacing={3}>
              {filteredOrders.map((order) => {
                const currentStage = getCurrentStage(order.orderStatus);
                const badge =
                  STATUS_BADGE[currentStage] || STATUS_BADGE.ordered;

                return (
                  <Paper
                    key={order._id}
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, sm: 3 },
                      borderRadius: 3.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EAE8E3",
                      transition: "border-color 0.2s ease",
                      "&:hover": { borderColor: "#D0CCC3" },
                    }}
                  >
                    {/* HEADER: ID, Date & Status Badges */}
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 1.5,
                        mb: 2.5,
                      }}
                    >
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontFamily: "monospace",
                              fontWeight: 800,
                              color: "#141414",
                            }}
                          >
                            #{order._id.substring(0, 8).toUpperCase()}
                          </Typography>
                          <Chip
                            label={badge.label.toUpperCase()}
                            size="small"
                            sx={{
                              bgcolor: badge.bg,
                              color: badge.color,
                              fontWeight: 700,
                              fontSize: "0.68rem",
                              height: 22,
                              borderRadius: 1.5,
                            }}
                          />
                        </Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.4 }}
                        >
                          Placed on {formatDate(order.createdAt)}
                        </Typography>
                      </Box>

                      <Chip
                        label={`Payment: ${(
                          order.paymentStatus || "pending"
                        ).toUpperCase()}`}
                        variant="outlined"
                        size="small"
                        color={
                          order.paymentStatus === "completed"
                            ? "success"
                            : "warning"
                        }
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          borderRadius: 1.5,
                        }}
                      />
                    </Box>

                    <Divider sx={{ mb: 2.5 }} />

                    {/* ITEMS PREVIEW (First 2 items) */}
                    <Stack spacing={1.5} sx={{ mb: 2.5 }}>
                      {order.items.slice(0, 2).map((item, index) => {
                        const seller = getSellerInfo(item.seller);
                        const itemBadge =
                          STATUS_BADGE[item.itemStatus || currentStage] ||
                          STATUS_BADGE.ordered;

                        return (
                          <Box
                            key={index}
                            sx={{
                              display: "flex",
                              gap: 2,
                              alignItems: "center",
                            }}
                          >
                            <Box
                              sx={{
                                width: 60,
                                height: 60,
                                flexShrink: 0,
                                borderRadius: 2,
                                bgcolor: "#F7F6F2",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "1px solid #EAE8E3",
                                p: 0.75,
                              }}
                            >
                              <img
                                src={getProductThumb(item.productId)}
                                alt={item.productId?.name || "Product"}
                                style={{
                                  maxWidth: "88%",
                                  maxHeight: "88%",
                                  objectFit: "contain",
                                }}
                              />
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                fontWeight={700}
                                color="#141414"
                                noWrap
                              >
                                {item.productId
                                  ? item.productId.name
                                  : "Product Name Unavailable"}
                              </Typography>

                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                flexWrap="wrap"
                                sx={{ mt: 0.3 }}
                              >
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Qty: {item.purchasedQty} × ₦
                                  {Number(
                                    item.payablePrice || 0
                                  ).toLocaleString()}
                                </Typography>

                                {seller && (
                                  <Box
                                    onClick={() =>
                                      navigate(`/store/${seller.id}`)
                                    }
                                    sx={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 0.4,
                                      cursor: "pointer",
                                      color: "#6A1B1A",
                                      "&:hover": { textDecoration: "underline" },
                                    }}
                                  >
                                    <StorefrontOutlinedIcon
                                      sx={{ fontSize: 12 }}
                                    />
                                    <Typography
                                      variant="caption"
                                      fontWeight={700}
                                    >
                                      {seller.name}
                                    </Typography>
                                  </Box>
                                )}

                                <Chip
                                  label={itemBadge.label}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: "0.62rem",
                                    fontWeight: 700,
                                    bgcolor: itemBadge.bg,
                                    color: itemBadge.color,
                                    borderRadius: 1,
                                  }}
                                />
                              </Stack>
                            </Box>

                            <Typography
                              variant="body2"
                              fontWeight={800}
                              color="#141414"
                            >
                              ₦
                              {(
                                Number(item.payablePrice || 0) *
                                Number(item.purchasedQty || 1)
                              ).toLocaleString()}
                            </Typography>
                          </Box>
                        );
                      })}

                      {order.items.length > 2 && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#6A1B1A",
                            fontWeight: 700,
                            pl: 9.5,
                          }}
                        >
                          + {order.items.length - 2} more{" "}
                          {order.items.length - 2 === 1 ? "item" : "items"}
                        </Typography>
                      )}
                    </Stack>

                    {/* FOOTER: Total & Actions */}
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        pt: 2,
                        borderTop: "1px dashed #E0DDD7",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          Total Amount (
                          {order.paymentType === "cod" ? "COD" : "Card"})
                        </Typography>
                        <Typography
                          variant="h6"
                          fontWeight={800}
                          color="#6A1B1A"
                        >
                          ₦{Number(order.totalAmount || 0).toLocaleString()}
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() => handleOpenDetails(order)}
                          sx={{
                            borderRadius: 2,
                            borderColor: "#141414",
                            color: "#141414",
                            fontWeight: 700,
                            px: 2,
                            "&:hover": {
                              borderColor: "#6A1B1A",
                              color: "#6A1B1A",
                              bgcolor: "rgba(106, 27, 26, 0.04)",
                            },
                          }}
                        >
                          Order Details
                        </Button>

                        {canCancel(order) && (
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<CancelOutlinedIcon />}
                            onClick={() => onCancelOrder(order._id)}
                            sx={{ borderRadius: 2, fontWeight: 600 }}
                          >
                            Cancel
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Container>

        {/* --- ORDER DETAILS POPUP DIALOG --- */}
        <Dialog
          open={openDetails}
          onClose={handleCloseDetails}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3.5,
              border: "1px solid #EAE8E3",
            },
          }}
        >
          {selectedOrder && (
            <>
              <DialogTitle
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  bgcolor: "#FAF9F6",
                  borderBottom: "1px solid #EAE8E3",
                  py: 2,
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={800} color="#141414">
                    Order Details
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontFamily: "monospace", color: "#666" }}
                  >
                    #{selectedOrder._id}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Chip
                    label={(
                      selectedOrder.paymentStatus || "pending"
                    ).toUpperCase()}
                    color={
                      selectedOrder.paymentStatus === "completed"
                        ? "success"
                        : "warning"
                    }
                    size="small"
                    sx={{ fontWeight: 700, borderRadius: 1.5 }}
                  />
                  <IconButton onClick={handleCloseDetails} size="small">
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              </DialogTitle>

              <DialogContent dividers sx={{ p: 3 }}>
                {/* 1. TRACKING STEPPER */}
                {getCurrentStage(selectedOrder.orderStatus) !== "cancelled" ? (
                  <Box
                    sx={{
                      p: 2.5,
                      mb: 3,
                      borderRadius: 2.5,
                      bgcolor: "#FAF9F6",
                      border: "1px solid #EAE8E3",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <LocalShippingOutlinedIcon
                        sx={{ fontSize: 18, color: "#6A1B1A" }}
                      />
                      <Typography variant="subtitle2" fontWeight={700}>
                        Delivery Progress
                      </Typography>
                    </Box>
                    <Stepper
                      activeStep={getActiveStep(selectedOrder.orderStatus) - 1}
                      alternativeLabel
                    >
                      {steps.map((label) => (
                        <Step key={label}>
                          <StepLabel
                            StepIconProps={{
                              sx: {
                                "&.Mui-active": { color: "#6A1B1A" },
                                "&.Mui-completed": { color: "#2E7D32" },
                              },
                            }}
                          >
                            {label}
                          </StepLabel>
                        </Step>
                      ))}
                    </Stepper>
                  </Box>
                ) : (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      mb: 3,
                      borderRadius: 2.5,
                      bgcolor: "#FDECEC",
                      color: "#B42318",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700}>
                      This order was cancelled.
                    </Typography>
                  </Paper>
                )}

                {/* 2. SHIPPING ADDRESS */}
                {selectedOrder.addressId && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      bgcolor: "#FAF9F6",
                      border: "1px solid #EAE8E3",
                      borderRadius: 2.5,
                      mb: 3,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 1,
                        color: "#141414",
                      }}
                    >
                      <LocationOnOutlinedIcon
                        fontSize="small"
                        sx={{ color: "#6A1B1A" }}
                      />
                      <Typography variant="subtitle2" fontWeight={700}>
                        Shipping Address
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={600}>
                      {selectedOrder.addressId.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedOrder.addressId.address},{" "}
                      {selectedOrder.addressId.city ||
                        selectedOrder.addressId.cityDistrictTown}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {[
                        selectedOrder.addressId.postalCode ||
                          selectedOrder.addressId.pinCode,
                        selectedOrder.addressId.state ||
                          selectedOrder.addressId.country,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{ mt: 0.75 }}
                    >
                      {selectedOrder.addressId.phoneNumber ||
                        selectedOrder.addressId.mobileNumber}
                    </Typography>
                  </Paper>
                )}

                {/* 3. FULL ITEMS LIST (WITH VENDOR & ITEM FULFILLMENT STATUS) */}
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: "#666",
                    display: "block",
                    mb: 1.5,
                  }}
                >
                  ITEMS ({selectedOrder.items.length})
                </Typography>

                <Stack spacing={1.5} sx={{ mb: 3 }}>
                  {selectedOrder.items.map((item, index) => {
                    const seller = getSellerInfo(item.seller);
                    const itemBadge =
                      STATUS_BADGE[
                        item.itemStatus ||
                          getCurrentStage(selectedOrder.orderStatus)
                      ] || STATUS_BADGE.ordered;

                    return (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          gap: 2,
                          alignItems: "center",
                          p: 1.5,
                          borderRadius: 2,
                          border: "1px solid #F0EEE9",
                        }}
                      >
                        <Box
                          sx={{
                            width: 52,
                            height: 52,
                            flexShrink: 0,
                            borderRadius: 1.5,
                            bgcolor: "#F7F6F2",
                            border: "1px solid #EAE8E3",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            p: 0.5,
                          }}
                        >
                          <img
                            src={getProductThumb(item.productId)}
                            alt={item.productId?.name || "product"}
                            style={{
                              maxWidth: "88%",
                              maxHeight: "88%",
                              objectFit: "contain",
                            }}
                          />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={700} noWrap>
                            {item.productId?.name || "Product Name Unavailable"}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                          >
                            Qty: {item.purchasedQty} × ₦
                            {Number(item.payablePrice || 0).toLocaleString()}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{ mt: 0.5 }}
                          >
                            {seller && (
                              <Chip
                                icon={
                                  <StorefrontOutlinedIcon
                                    sx={{ fontSize: 12 }}
                                  />
                                }
                                label={seller.name}
                                size="small"
                                onClick={() => {
                                  handleCloseDetails();
                                  navigate(`/store/${seller.id}`);
                                }}
                                sx={{
                                  height: 20,
                                  fontSize: "0.65rem",
                                  fontWeight: 700,
                                  bgcolor: "#FAF9F6",
                                  border: "1px solid #EAE8E3",
                                  cursor: "pointer",
                                  "& .MuiChip-icon": { color: "#6A1B1A" },
                                }}
                              />
                            )}
                            <Chip
                              label={itemBadge.label}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: "0.65rem",
                                fontWeight: 700,
                                bgcolor: itemBadge.bg,
                                color: itemBadge.color,
                              }}
                            />
                          </Stack>
                        </Box>
                        <Typography variant="body2" fontWeight={800}>
                          ₦
                          {(
                            Number(item.payablePrice || 0) *
                            Number(item.purchasedQty || 1)
                          ).toLocaleString()}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack>

                {/* 4. PAYMENT INFO */}
                <Box
                  sx={{
                    pt: 2,
                    borderTop: "1px dashed #E0DDD7",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <ReceiptLongOutlinedIcon
                        sx={{ fontSize: 18, color: "#6A1B1A" }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Payment Method
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700}>
                      {selectedOrder.paymentType === "cod"
                        ? "Cash On Delivery"
                        : "Online Card (Paystack)"}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      mt: 1.5,
                    }}
                  >
                    <Typography variant="subtitle1" fontWeight={700}>
                      Total Paid
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#6A1B1A">
                      ₦{Number(selectedOrder.totalAmount || 0).toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </DialogContent>

              <DialogActions
                sx={{
                  p: 2,
                  bgcolor: "#FAF9F6",
                  borderTop: "1px solid #EAE8E3",
                }}
              >
                <Button
                  onClick={handleCloseDetails}
                  variant="outlined"
                  sx={{
                    borderColor: "#141414",
                    color: "#141414",
                    fontWeight: 600,
                  }}
                >
                  Close
                </Button>
                {canCancel(selectedOrder) && (
                  <Button
                    onClick={() => onCancelOrder(selectedOrder._id)}
                    variant="contained"
                    color="error"
                    sx={{ fontWeight: 700 }}
                  >
                    Cancel Order
                  </Button>
                )}
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Layout>
  );
};

export default OrderPage;