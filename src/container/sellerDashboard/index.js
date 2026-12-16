import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Tabs,
  Tab,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  CircularProgress,
  MenuItem,
  TextField,
  Divider,
  Stack,
} from "@mui/material";
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  StorefrontOutlined as StoreIcon,
  Inventory2Outlined as InventoryIcon,
  LocalShippingOutlined as OrderIcon,
  PaymentsOutlined as RevenueIcon,
  OpenInNew as OpenInNewIcon,
} from "@mui/icons-material";
import Layout from "../../components/layout";
import { getMyProducts, deleteProduct } from "../../actions/product.Action";
import { getSellerOrders, updateOrderStatus } from "../../actions/order.Action";

const SellerDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { products = [], loading: productsLoading } = useSelector(
    (state) => state.product
  );
  const {
    orders = [],
    totalSales = 0,
    loading: ordersLoading,
  } = useSelector((state) => state.order);

  const [tab, setTab] = useState(0);
  const [orderFilter, setOrderFilter] = useState("all");

  useEffect(() => {
    dispatch(getMyProducts());
    dispatch(getSellerOrders());
  }, [dispatch]);

  const handleDeleteProduct = (id, name) => {
    if (window.confirm(`Delete "${name}" from your store?`)) {
      dispatch(deleteProduct(id)).then(() => {
        dispatch(getMyProducts());
      });
    }
  };

  const handleStatusChange = (orderId, newStatus) => {
    dispatch(updateOrderStatus({ orderId, type: newStatus })).then(() => {
      dispatch(getSellerOrders());
    });
  };

  const storeName =
    user?.sellerProfile?.storeName || `${user?.name || "Vendor"}'s Store`;

  const lowStockCount = products.filter((p) => Number(p.quantity) <= 3).length;

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((order) => {
      const status = order.items?.[0]?.itemStatus || "ordered";
      return status === orderFilter;
    });
  }, [orders, orderFilter]);

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "90vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* --- 1. EDITORIAL VENDOR HEADER --- */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2.5,
              mb: 4,
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                <Chip
                  icon={<StoreIcon sx={{ fontSize: 15 }} />}
                  label="CARTHUB SELLER STUDIO"
                  size="small"
                  sx={{
                    bgcolor: "#EFECE6",
                    color: "#141414",
                    fontWeight: 800,
                    fontSize: "0.68rem",
                    letterSpacing: "0.06em",
                    "& .MuiChip-icon": { color: "#6A1B1A" },
                  }}
                />
                {user?._id && (
                  <Button
                    size="small"
                    endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                    onClick={() => navigate(`/store/${user._id}`)}
                    sx={{
                      color: "#6A1B1A",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      textTransform: "none",
                    }}
                  >
                    View Public Storefront
                  </Button>
                )}
              </Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#141414",
                  fontSize: { xs: "1.6rem", md: "2.1rem" },
                }}
              >
                {storeName}
              </Typography>
              {user?.sellerProfile?.storeDescription && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                  {user.sellerProfile.storeDescription}
                </Typography>
              )}
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/product/add")}
              sx={{
                bgcolor: "#6A1B1A",
                fontWeight: 700,
                px: 3,
                py: 1.3,
                borderRadius: 2.5,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              Add New Product
            </Button>
          </Box>

          {/* --- 2. KPI SUMMARY STRIP --- */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2.5,
              mb: 4,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3.5,
                bgcolor: "#141414",
                color: "#FFFFFF",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ letterSpacing: "0.08em", color: "#B8B5AE", fontWeight: 700 }}
                >
                  VERIFIED REVENUE
                </Typography>
                <RevenueIcon sx={{ color: "#E57373", fontSize: 22 }} />
              </Box>
              <Typography variant="h4" fontWeight={800}>
                ₦{Number(totalSales).toLocaleString()}
              </Typography>
              <Typography variant="caption" sx={{ color: "#9E9B95" }}>
                From completed customer payments
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3.5,
                bgcolor: "#FFFFFF",
                border: "1px solid #EAE8E3",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ letterSpacing: "0.08em", color: "#666", fontWeight: 700 }}
                >
                  VENDOR ORDERS
                </Typography>
                <OrderIcon sx={{ color: "#6A1B1A", fontSize: 22 }} />
              </Box>
              <Typography variant="h4" fontWeight={800} color="#141414">
                {orders.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Orders containing your products
              </Typography>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3.5,
                bgcolor: "#FFFFFF",
                border: "1px solid #EAE8E3",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.5,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ letterSpacing: "0.08em", color: "#666", fontWeight: 700 }}
                >
                  ACTIVE LISTINGS
                </Typography>
                <InventoryIcon sx={{ color: "#6A1B1A", fontSize: 22 }} />
              </Box>
              <Typography variant="h4" fontWeight={800} color="#141414">
                {products.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {lowStockCount > 0
                  ? `${lowStockCount} low or out of stock`
                  : "All inventory stocked"}
              </Typography>
            </Paper>
          </Box>

          {/* --- 3. TABS: INVENTORY VS ORDERS --- */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3.5,
              bgcolor: "#FFFFFF",
              border: "1px solid #EAE8E3",
              overflow: "hidden",
            }}
          >
            <Tabs
              value={tab}
              onChange={(_, val) => setTab(val)}
              sx={{
                px: 3,
                pt: 1,
                borderBottom: "1px solid #EAE8E3",
                "& .MuiTab-root": {
                  fontWeight: 700,
                  textTransform: "none",
                  fontSize: "0.95rem",
                  color: "#666",
                },
                "& .Mui-selected": { color: "#6A1B1A !important" },
                "& .MuiTabs-indicator": { bgcolor: "#6A1B1A", height: 3 },
              }}
            >
              <Tab label={`My Products (${products.length})`} />
              <Tab label={`Customer Orders (${orders.length})`} />
            </Tabs>

            {/* TAB 0: SELLER INVENTORY */}
            {tab === 0 && (
              <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
                {productsLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                    <CircularProgress sx={{ color: "#6A1B1A" }} />
                  </Box>
                ) : products.length === 0 ? (
                  <Box sx={{ textAlign: "center", py: 7 }}>
                    <Typography variant="h6" fontWeight={800} gutterBottom>
                      No products listed yet
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3 }}
                    >
                      Publish your first item to start receiving CartHub
                      orders.
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => navigate("/product/add")}
                      sx={{
                        bgcolor: "#6A1B1A",
                        fontWeight: 700,
                        borderRadius: 2.5,
                        "&:hover": { bgcolor: "#4A100F" },
                      }}
                    >
                      Create First Listing
                    </Button>
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {products.map((prod) => {
                      const img =
                        (prod.images && prod.images[0]?.img) || prod.image;
                      const outOfStock = Number(prod.quantity) <= 0;

                      return (
                        <Box
                          key={prod._id}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            border: "1px solid #EAE8E3",
                            bgcolor: "#FAF9F6",
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: { xs: "flex-start", sm: "center" },
                            justifyContent: "space-between",
                            gap: 2,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                              minWidth: 0,
                            }}
                          >
                            <Avatar
                              src={img}
                              variant="rounded"
                              sx={{
                                width: 64,
                                height: 64,
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EAE8E3",
                              }}
                            />
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant="subtitle1"
                                fontWeight={800}
                                color="#141414"
                                noWrap
                              >
                                {prod.name}
                              </Typography>
                              <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                sx={{ mt: 0.5 }}
                              >
                                <Typography
                                  variant="body2"
                                  fontWeight={800}
                                  color="#6A1B1A"
                                >
                                  ₦{Number(prod.price).toLocaleString()}
                                </Typography>
                                <Chip
                                  label={prod.category}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: "0.68rem",
                                    textTransform: "capitalize",
                                    bgcolor: "#EFECE6",
                                    fontWeight: 700,
                                  }}
                                />
                                <Chip
                                  label={
                                    outOfStock
                                      ? "Sold Out"
                                      : `${prod.quantity} in stock`
                                  }
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: "0.68rem",
                                    fontWeight: 700,
                                    bgcolor: outOfStock ? "#FDECEC" : "#EDF7ED",
                                    color: outOfStock ? "#B42318" : "#1E4620",
                                  }}
                                />
                              </Stack>
                            </Box>
                          </Box>

                          <Stack direction="row" spacing={1}>
                            <Tooltip title="Edit Listing">
                              <IconButton
                                onClick={() =>
                                  navigate(`/product/edit/${prod._id}`)
                                }
                                sx={{
                                  bgcolor: "#FFFFFF",
                                  border: "1px solid #EAE8E3",
                                  "&:hover": { borderColor: "#141414" },
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Listing">
                              <IconButton
                                onClick={() =>
                                  handleDeleteProduct(prod._id, prod.name)
                                }
                                sx={{
                                  bgcolor: "#FFFFFF",
                                  border: "1px solid #EAE8E3",
                                  color: "#D32F2F",
                                  "&:hover": {
                                    bgcolor: "#FDECEC",
                                    borderColor: "#D32F2F",
                                  },
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            )}

            {/* TAB 1: VENDOR ORDERS */}
            {tab === 1 && (
              <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
                {ordersLoading ? (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                    <CircularProgress sx={{ color: "#6A1B1A" }} />
                  </Box>
                ) : orders.length === 0 ? (
                  <Box sx={{ textAlign: "center", py: 7 }}>
                    <Typography variant="h6" fontWeight={800} gutterBottom>
                      No customer orders yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      When shoppers purchase your items, their orders and
                      shipping details will appear here.
                    </Typography>
                  </Box>
                ) : (
                  <>
                    {/* Fulfillment Status Filter Chips */}
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        overflowX: "auto",
                        pb: 2,
                        mb: 1,
                        "&::-webkit-scrollbar": { display: "none" },
                      }}
                    >
                      {["all", "ordered", "packed", "shipped", "delivered"].map(
                        (st) => {
                          const active = orderFilter === st;
                          return (
                            <Chip
                              key={st}
                              label={
                                st === "all"
                                  ? `All (${orders.length})`
                                  : st.charAt(0).toUpperCase() + st.slice(1)
                              }
                              onClick={() => setOrderFilter(st)}
                              sx={{
                                height: 32,
                                fontWeight: 700,
                                fontSize: "0.78rem",
                                borderRadius: 2,
                                bgcolor: active ? "#141414" : "#FAF9F6",
                                color: active ? "#FFFFFF" : "#141414",
                                border: active
                                  ? "1px solid #141414"
                                  : "1px solid #EAE8E3",
                              }}
                            />
                          );
                        }
                      )}
                    </Box>

                    {filteredOrders.length === 0 ? (
                      <Box sx={{ textAlign: "center", py: 5 }}>
                        <Typography variant="body2" color="text.secondary">
                          No orders with status "{orderFilter}".
                        </Typography>
                      </Box>
                    ) : (
                      <Stack spacing={2.5}>
                        {filteredOrders.map((order) => {
                          const currentItemStatus =
                            order.items?.[0]?.itemStatus || "ordered";
                          const isCancelled =
                            order.paymentStatus === "cancelled" ||
                            currentItemStatus === "cancelled";

                          return (
                            <Box
                              key={order._id}
                              sx={{
                                p: 3,
                                borderRadius: 3,
                                border: "1px solid #EAE8E3",
                                bgcolor: "#FAF9F6",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: { xs: "column", sm: "row" },
                                  justifyContent: "space-between",
                                  alignItems: { xs: "flex-start", sm: "center" },
                                  gap: 2,
                                  mb: 2,
                                }}
                              >
                                <Box>
                                  <Stack
                                    direction="row"
                                    spacing={1.2}
                                    alignItems="center"
                                  >
                                    <Typography
                                      variant="subtitle1"
                                      fontWeight={800}
                                      sx={{ fontFamily: "monospace" }}
                                    >
                                      ORDER #{order._id.slice(-6).toUpperCase()}
                                    </Typography>
                                    <Chip
                                      label={order.paymentStatus.toUpperCase()}
                                      size="small"
                                      sx={{
                                        height: 22,
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        bgcolor:
                                          order.paymentStatus === "completed"
                                            ? "#EDF7ED"
                                            : "#FFF4E5",
                                        color:
                                          order.paymentStatus === "completed"
                                            ? "#1E4620"
                                            : "#8A5300",
                                      }}
                                    />
                                  </Stack>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    Buyer: {order.user?.name || "Customer"} •{" "}
                                    {new Date(
                                      order.createdAt
                                    ).toLocaleDateString()}
                                  </Typography>
                                </Box>

                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                  }}
                                >
                                  <Box sx={{ textAlign: "right" }}>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      display="block"
                                    >
                                      Your Payout
                                    </Typography>
                                    <Typography
                                      variant="subtitle1"
                                      fontWeight={800}
                                      color="#6A1B1A"
                                    >
                                      ₦
                                      {Number(
                                        order.vendorSubtotal || order.totalAmount
                                      ).toLocaleString()}
                                    </Typography>
                                  </Box>

                                  {!isCancelled && (
                                    <TextField
                                      select
                                      size="small"
                                      label="Fulfillment"
                                      value={currentItemStatus}
                                      onChange={(e) =>
                                        handleStatusChange(
                                          order._id,
                                          e.target.value
                                        )
                                      }
                                      sx={{ minWidth: 145, bgcolor: "#FFFFFF" }}
                                    >
                                      <MenuItem
                                        value="ordered"
                                        disabled={
                                          currentItemStatus !== "ordered"
                                        }
                                      >
                                        Ordered
                                      </MenuItem>
                                      <MenuItem value="packed">Packed</MenuItem>
                                      <MenuItem value="shipped">
                                        Shipped
                                      </MenuItem>
                                      <MenuItem value="delivered">
                                        Delivered
                                      </MenuItem>
                                    </TextField>
                                  )}
                                </Box>
                              </Box>

                              <Divider sx={{ my: 1.5 }} />

                              {/* Vendor's Items in this Order */}
                              <Stack spacing={1.2}>
                                {order.items.map((item, idx) => {
                                  const p = item.productId || {};
                                  const thumb =
                                    (p.images && p.images[0]?.img) || p.image;
                                  return (
                                    <Box
                                      key={idx}
                                      sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 1.5,
                                        }}
                                      >
                                        <Avatar
                                          src={thumb}
                                          variant="rounded"
                                          sx={{
                                            width: 40,
                                            height: 40,
                                            bgcolor: "#FFFFFF",
                                            border: "1px solid #EAE8E3",
                                          }}
                                        />
                                        <Box>
                                          <Typography
                                            variant="body2"
                                            fontWeight={700}
                                          >
                                            {p.name || "Product"}
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            color="text.secondary"
                                          >
                                            Qty: {item.purchasedQty} × ₦
                                            {Number(
                                              item.payablePrice
                                            ).toLocaleString()}
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Typography
                                        variant="body2"
                                        fontWeight={700}
                                      >
                                        ₦
                                        {(
                                          item.payablePrice * item.purchasedQty
                                        ).toLocaleString()}
                                      </Typography>
                                    </Box>
                                  );
                                })}
                              </Stack>

                              {order.addressId && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ display: "block", mt: 1.5 }}
                                >
                                  Ship to: {order.addressId.name} —{" "}
                                  {order.addressId.address},{" "}
                                  {order.addressId.city ||
                                    order.addressId.cityDistrictTown}{" "}
                                  ({order.addressId.phoneNumber ||
                                    order.addressId.mobileNumber})
                                </Typography>
                              )}
                            </Box>
                          );
                        })}
                      </Stack>
                    )}
                  </>
                )}
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </Layout>
  );
};

export default SellerDashboard;