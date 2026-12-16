import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  CircularProgress,
  MenuItem,
  Select,
  FormControl,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Avatar,
  Container,
  InputBase,
  Stack,
  Tabs,
  Tab,
} from "@mui/material";
import {
  PaymentsOutlined,
  ShoppingBagOutlined,
  LocalShippingOutlined,
  PersonOutline,
  Inventory2Outlined,
  Close,
  LocationOnOutlined,
  ReceiptLongOutlined,
  PhoneOutlined,
  Search,
  AddCircleOutline,
  InboxOutlined,
  StorefrontOutlined,
  OpenInNew,
  VerifiedOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout";
import {
  getAllOrders,
  updateOrderStatus,
  getOrderDetails,
} from "../../actions/order.Action";
import api from "../../actions/axios";

const STATUS_STYLES = {
  ordered: { bg: "#FFF4E5", color: "#B76E00", label: "Ordered" },
  packed: { bg: "#E8F4FD", color: "#0B6BCB", label: "Packed" },
  shipped: { bg: "#F3E8FF", color: "#6B21A8", label: "Shipped" },
  delivered: { bg: "#EDF7ED", color: "#1E4620", label: "Delivered" },
  cancelled: { bg: "#FDECEC", color: "#B42318", label: "Cancelled" },
};

const getItemVendorName = (item) => {
  const sellerObj = item?.seller || item?.productId?.seller;
  if (!sellerObj || typeof sellerObj !== "object") return "CartHub Direct";
  return (
    sellerObj.sellerProfile?.storeName ||
    sellerObj.name ||
    "Independent Seller"
  );
};

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const orderState = useSelector((state) => state.order);
  const auth = useSelector((state) => state.auth);
  const { adminOrders = [], totalSales = 0, loading, orderDetails } = orderState;

  const [activeTab, setActiveTab] = useState(0); // 0 = Orders, 1 = Stores
  const [sellers, setSellers] = useState([]);
  const [sellersLoading, setSellersLoading] = useState(false);
  const [storeSearch, setStoreSearch] = useState("");

  const [openDetails, setOpenDetails] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSellers = useCallback(async () => {
    try {
      setSellersLoading(true);
      const token = auth.token || localStorage.getItem("token");
      const res = await api.get("/sellers", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setSellers(res.data?.sellers || []);
    } catch (err) {
      console.error("Failed to fetch sellers:", err);
    } finally {
      setSellersLoading(false);
    }
  }, [auth.token]);

  useEffect(() => {
    if (auth.authenticate) {
      dispatch(getAllOrders());
      fetchSellers();
    }
  }, [auth.authenticate, dispatch, fetchSellers]);

  const handleStatusUpdate = (orderId, nextStatus) => {
    dispatch(updateOrderStatus({ orderId, type: nextStatus }));
  };

  const getCurrentStatus = (statusArray) => {
    if (!statusArray || !Array.isArray(statusArray)) return "ordered";
    const isCancelled = statusArray.find(
      (s) => s.type === "cancelled" && s.isCompleted
    );
    if (isCancelled) return "cancelled";

    let currentStep = "ordered";
    for (let step of statusArray) {
      if (step.isCompleted) {
        currentStep = step.type;
      }
    }
    return currentStep;
  };

  const pendingShipmentCount = useMemo(() => {
    return adminOrders.filter((o) => {
      const st = getCurrentStatus(o.orderStatus);
      return st !== "delivered" && st !== "cancelled";
    }).length;
  }, [adminOrders]);

  const vendorList = useMemo(() => {
    const names = new Set();
    sellers.forEach((s) => {
      if (s.sellerProfile?.storeName) names.add(s.sellerProfile.storeName);
    });
    adminOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        names.add(getItemVendorName(item));
      });
    });
    return Array.from(names).sort();
  }, [sellers, adminOrders]);

  const filteredOrders = useMemo(() => {
    return adminOrders.filter((order) => {
      const currentStatus = getCurrentStatus(order.orderStatus);
      const matchesStatus =
        statusFilter === "all" || currentStatus === statusFilter;

      const orderVendors = (order.items || []).map(getItemVendorName);
      const matchesVendor =
        vendorFilter === "all" || orderVendors.includes(vendorFilter);

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesStatus && matchesVendor;

      const matchesId = order._id?.toLowerCase().includes(q);
      const matchesName = order.user?.name?.toLowerCase().includes(q);
      const matchesEmail = order.user?.email?.toLowerCase().includes(q);
      const matchesStore = orderVendors.some((v) =>
        v.toLowerCase().includes(q)
      );

      return (
        matchesStatus &&
        matchesVendor &&
        (matchesId || matchesName || matchesEmail || matchesStore)
      );
    });
  }, [adminOrders, statusFilter, vendorFilter, searchQuery]);

  const filteredSellers = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    if (!q) return sellers;
    return sellers.filter((s) => {
      const store = s.sellerProfile?.storeName?.toLowerCase() || "";
      const owner = s.name?.toLowerCase() || "";
      const email = s.email?.toLowerCase() || "";
      return store.includes(q) || owner.includes(q) || email.includes(q);
    });
  }, [sellers, storeSearch]);

  const handleOpenOrder = (orderId) => {
    dispatch(getOrderDetails({ orderId }));
    setOpenDetails(true);
  };

  const handleCloseOrder = () => {
    setOpenDetails(false);
  };

  if (loading && !openDetails && adminOrders.length === 0) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "80vh",
            gap: 2,
          }}
        >
          <CircularProgress size={44} sx={{ color: "#6A1B1A" }} />
          <Typography variant="body2" color="text.secondary">
            Loading CartHub analytics & orders...
          </Typography>
        </Box>
      </Layout>
    );
  }

  const activeOrder =
    orderDetails && orderDetails._id ? orderDetails : null;

  const renderStatusPill = (statusKey) => {
    const style = STATUS_STYLES[statusKey] || STATUS_STYLES.ordered;
    return (
      <Chip
        label={style.label.toUpperCase()}
        size="small"
        sx={{
          bgcolor: style.bg,
          color: style.color,
          fontWeight: 700,
          fontSize: "0.7rem",
          letterSpacing: "0.04em",
          borderRadius: 1.5,
        }}
      />
    );
  };

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "90vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
          {/* TOP HEADER */}
          <Box
            sx={{
              mb: 4,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{
                  color: "#6A1B1A",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  display: "block",
                }}
              >
                CARTHUB ADMIN CONSOLE •{" "}
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#141414",
                  fontSize: { xs: "1.6rem", md: "2.1rem" },
                }}
              >
                Platform Overview
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddCircleOutline />}
              onClick={() => navigate("/product/add")}
              sx={{
                bgcolor: "#6A1B1A",
                fontWeight: 700,
                px: 2.5,
                py: 1.2,
                borderRadius: 2.5,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              Add New Product
            </Button>
          </Box>

          {/* KPI STATS CARDS */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Card 1: Gross Marketplace Volume */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3.5,
                  bgcolor: "#6A1B1A",
                  color: "#FFFFFF",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#F5C2C1",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    GROSS MARKETPLACE GMV
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      mt: 1,
                      fontSize: { xs: "1.9rem", lg: "2.3rem" },
                    }}
                  >
                    ₦{(totalSales || 0).toLocaleString()}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "rgba(255,255,255,0.75)",
                      mt: 0.75,
                      display: "block",
                    }}
                  >
                    Across {sellers.length || vendorList.length || 1} registered{" "}
                    {(sellers.length || vendorList.length) === 1
                      ? "storefront"
                      : "storefronts"}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2.5,
                    bgcolor: "rgba(255,255,255,0.14)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PaymentsOutlined sx={{ fontSize: 24, color: "#FFFFFF" }} />
                </Box>
              </Paper>
            </Grid>

            {/* Card 2: Total Orders */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3.5,
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EAE8E3",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#666",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    TOTAL ORDERS
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: "#141414",
                      mt: 1,
                      fontSize: { xs: "1.9rem", lg: "2.3rem" },
                    }}
                  >
                    {adminOrders.length}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.75, display: "block" }}
                  >
                    {pendingShipmentCount} active fulfillment
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2.5,
                    bgcolor: "#F7F6F2",
                    border: "1px solid #EAE8E3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ShoppingBagOutlined sx={{ fontSize: 24, color: "#141414" }} />
                </Box>
              </Paper>
            </Grid>

            {/* Card 3: Registered Stores */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={0}
                onClick={() => setActiveTab(1)}
                sx={{
                  p: 3,
                  borderRadius: 3.5,
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EAE8E3",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                  "&:hover": { borderColor: "#6A1B1A" },
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#666",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    VENDOR STOREFRONTS
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: "#141414",
                      mt: 1,
                      fontSize: { xs: "1.9rem", lg: "2.3rem" },
                    }}
                  >
                    {sellers.length}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#6A1B1A",
                      fontWeight: 700,
                      mt: 0.75,
                      display: "block",
                    }}
                  >
                    Click to view all stores →
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2.5,
                    bgcolor: "#FFF4E5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StorefrontOutlined sx={{ fontSize: 24, color: "#6A1B1A" }} />
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* SECTION TABS: ORDERS VS STORES */}
          <Paper
            elevation={0}
            sx={{
              mb: 3.5,
              px: 2,
              borderRadius: 3,
              bgcolor: "#FFFFFF",
              border: "1px solid #EAE8E3",
            }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, val) => setActiveTab(val)}
              sx={{
                "& .MuiTab-root": {
                  fontWeight: 800,
                  textTransform: "none",
                  fontSize: "0.95rem",
                  color: "#666",
                  py: 1.8,
                },
                "& .Mui-selected": { color: "#6A1B1A !important" },
                "& .MuiTabs-indicator": { bgcolor: "#6A1B1A", height: 3 },
              }}
            >
              <Tab
                icon={<LocalShippingOutlined sx={{ fontSize: 19 }} />}
                iconPosition="start"
                label={`Orders (${adminOrders.length})`}
              />
              <Tab
                icon={<StorefrontOutlined sx={{ fontSize: 19 }} />}
                iconPosition="start"
                label={`Stores (${sellers.length})`}
              />
            </Tabs>
          </Paper>

          {/* ==================== TAB 0: ORDERS ==================== */}
          {activeTab === 0 && (
            <>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "stretch", md: "center" },
                  gap: 2,
                  mb: 2.5,
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={800} color="#141414">
                    Order Management
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Click any order row to inspect vendor breakdown and shipping details
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 1.5,
                  }}
                >
                  {vendorList.length > 0 && (
                    <FormControl size="small" sx={{ minWidth: 185 }}>
                      <Select
                        value={vendorFilter}
                        onChange={(e) => setVendorFilter(e.target.value)}
                        sx={{
                          height: 40,
                          borderRadius: 2.5,
                          bgcolor: "#FFFFFF",
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#E0DDD7",
                          },
                        }}
                      >
                        <MenuItem value="all">
                          All Stores ({vendorList.length})
                        </MenuItem>
                        {vendorList.map((store) => (
                          <MenuItem key={store} value={store}>
                            {store}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E0DDD7",
                      borderRadius: 2.5,
                      px: 1.5,
                      height: 40,
                      width: { xs: "100%", sm: 270 },
                    }}
                  >
                    <Search sx={{ color: "#888", fontSize: 19, mr: 1 }} />
                    <InputBase
                      placeholder="Search ID, customer, store..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      sx={{ fontSize: "0.85rem", flex: 1 }}
                    />
                  </Box>
                </Box>
              </Box>

              {/* STATUS FILTER PILLS */}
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
                {[
                  "all",
                  "ordered",
                  "packed",
                  "shipped",
                  "delivered",
                  "cancelled",
                ].map((st) => {
                  const active = statusFilter === st;
                  return (
                    <Chip
                      key={st}
                      label={
                        st === "all"
                          ? `All (${adminOrders.length})`
                          : st.charAt(0).toUpperCase() + st.slice(1)
                      }
                      onClick={() => setStatusFilter(st)}
                      sx={{
                        height: 34,
                        fontWeight: 600,
                        fontSize: "0.8rem",
                        borderRadius: 2,
                        bgcolor: active ? "#141414" : "#FFFFFF",
                        color: active ? "#FFFFFF" : "#141414",
                        border: active
                          ? "1px solid #141414"
                          : "1px solid #E0DDD7",
                        "&:hover": {
                          bgcolor: active ? "#333333" : "#F2EFE9",
                        },
                      }}
                    />
                  );
                })}
              </Box>

              {filteredOrders.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 6,
                    textAlign: "center",
                    borderRadius: 3.5,
                    bgcolor: "#FFFFFF",
                    border: "1px solid #EAE8E3",
                  }}
                >
                  <InboxOutlined sx={{ fontSize: 44, color: "#BDBAB2", mb: 1 }} />
                  <Typography variant="h6" fontWeight={700} color="#141414">
                    No matching orders
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Try clearing your search query or switching filters.
                  </Typography>
                  {(statusFilter !== "all" ||
                    vendorFilter !== "all" ||
                    searchQuery) && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setStatusFilter("all");
                        setVendorFilter("all");
                        setSearchQuery("");
                      }}
                      sx={{ borderColor: "#141414", color: "#141414" }}
                    >
                      Reset Filters
                    </Button>
                  )}
                </Paper>
              ) : (
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 3.5,
                    overflow: "hidden",
                    border: "1px solid #EAE8E3",
                    bgcolor: "#FFFFFF",
                  }}
                >
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: "#F7F6F2" }}>
                          {[
                            "Order ID",
                            "Customer",
                            "Vendors",
                            "Items",
                            "Total",
                            "Payment",
                            "Fulfillment",
                            "Update Status",
                          ].map((head) => (
                            <TableCell
                              key={head}
                              sx={{
                                fontWeight: 700,
                                color: "#555",
                                fontSize: "0.75rem",
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                py: 1.8,
                                borderBottom: "1px solid #EAE8E3",
                              }}
                            >
                              {head}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredOrders.map((order) => {
                          const currentStatus = getCurrentStatus(
                            order.orderStatus
                          );
                          const isCancelled = currentStatus === "cancelled";
                          const uniqueStores = Array.from(
                            new Set((order.items || []).map(getItemVendorName))
                          );

                          return (
                            <TableRow
                              key={order._id}
                              hover
                              onClick={() => handleOpenOrder(order._id)}
                              sx={{
                                cursor: "pointer",
                                "&:hover": { bgcolor: "#FAF9F6" },
                                "& td": { borderBottom: "1px solid #F0EEE9" },
                              }}
                            >
                              <TableCell>
                                <Typography
                                  sx={{
                                    fontFamily: "monospace",
                                    color: "#141414",
                                    fontWeight: 700,
                                    fontSize: "0.85rem",
                                  }}
                                >
                                  #{order._id.substring(0, 8).toUpperCase()}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {new Date(
                                    order.createdAt
                                  ).toLocaleDateString()}
                                </Typography>
                              </TableCell>

                              <TableCell>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight={700}
                                  color="#141414"
                                >
                                  {order.user?.name || "Guest"}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {order.user?.email || ""}
                                </Typography>
                              </TableCell>

                              <TableCell sx={{ maxWidth: 180 }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 0.5,
                                  }}
                                >
                                  {uniqueStores.map((store) => (
                                    <Chip
                                      key={store}
                                      icon={
                                        <StorefrontOutlined
                                          sx={{
                                            fontSize: "13px !important",
                                            color: "#6A1B1A !important",
                                          }}
                                        />
                                      }
                                      label={store}
                                      size="small"
                                      sx={{
                                        height: 22,
                                        fontSize: "0.7rem",
                                        fontWeight: 700,
                                        bgcolor: "#F7F6F2",
                                        border: "1px solid #E5E2DC",
                                        color: "#141414",
                                      }}
                                    />
                                  ))}
                                </Box>
                              </TableCell>

                              <TableCell sx={{ maxWidth: 210 }}>
                                {order.items.slice(0, 2).map((item, i) => (
                                  <Typography
                                    key={i}
                                    variant="body2"
                                    fontSize="0.83rem"
                                    noWrap
                                  >
                                    <b>{item.purchasedQty}×</b>{" "}
                                    {item.productId?.name || "Item"}
                                  </Typography>
                                ))}
                                {order.items.length > 2 && (
                                  <Typography
                                    variant="caption"
                                    sx={{ color: "#6A1B1A", fontWeight: 600 }}
                                  >
                                    +{order.items.length - 2} more
                                  </Typography>
                                )}
                              </TableCell>

                              <TableCell>
                                <Typography
                                  fontWeight={800}
                                  color="#141414"
                                  fontSize="0.92rem"
                                >
                                  ₦
                                  {Number(
                                    order.totalAmount || 0
                                  ).toLocaleString()}
                                </Typography>
                              </TableCell>

                              <TableCell>
                                <Chip
                                  label={(
                                    order.paymentStatus || "pending"
                                  ).toUpperCase()}
                                  size="small"
                                  variant="outlined"
                                  color={
                                    order.paymentStatus === "completed"
                                      ? "success"
                                      : "warning"
                                  }
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: "0.68rem",
                                    borderRadius: 1.5,
                                  }}
                                />
                              </TableCell>

                              <TableCell>
                                {renderStatusPill(currentStatus)}
                              </TableCell>

                              <TableCell
                                onClick={(e) => e.stopPropagation()}
                                sx={{ minWidth: 145 }}
                              >
                                <FormControl
                                  size="small"
                                  fullWidth
                                  disabled={isCancelled}
                                >
                                  <Select
                                    value={
                                      isCancelled ? "cancelled" : currentStatus
                                    }
                                    onChange={(e) =>
                                      handleStatusUpdate(
                                        order._id,
                                        e.target.value
                                      )
                                    }
                                    sx={{
                                      fontSize: "0.8rem",
                                      height: 34,
                                      borderRadius: 2,
                                      bgcolor: "#FAF9F6",
                                    }}
                                  >
                                    {isCancelled ? (
                                      <MenuItem value="cancelled">
                                        Cancelled
                                      </MenuItem>
                                    ) : (
                                      [
                                        "ordered",
                                        "packed",
                                        "shipped",
                                        "delivered",
                                      ].map((status) => (
                                        <MenuItem
                                          key={status}
                                          value={status}
                                          disabled={status === "ordered"}
                                        >
                                          {status.charAt(0).toUpperCase() +
                                            status.slice(1)}
                                        </MenuItem>
                                      ))
                                    )}
                                  </Select>
                                </FormControl>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}
            </>
          )}

          {/* ==================== TAB 1: ALL STORES DIRECTORY ==================== */}
          {activeTab === 1 && (
            <>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  alignItems: { xs: "stretch", sm: "center" },
                  gap: 2,
                  mb: 3,
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={800} color="#141414">
                    Registered Storefronts ({sellers.length})
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Monitor vendor catalogs, order volume, and public storefronts
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E0DDD7",
                    borderRadius: 2.5,
                    px: 1.5,
                    height: 40,
                    width: { xs: "100%", sm: 290 },
                  }}
                >
                  <Search sx={{ color: "#888", fontSize: 19, mr: 1 }} />
                  <InputBase
                    placeholder="Search store name or owner..."
                    value={storeSearch}
                    onChange={(e) => setStoreSearch(e.target.value)}
                    sx={{ fontSize: "0.85rem", flex: 1 }}
                  />
                </Box>
              </Box>

              {sellersLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                  <CircularProgress sx={{ color: "#6A1B1A" }} />
                </Box>
              ) : filteredSellers.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 6,
                    textAlign: "center",
                    borderRadius: 3.5,
                    bgcolor: "#FFFFFF",
                    border: "1px solid #EAE8E3",
                  }}
                >
                  <StorefrontOutlined
                    sx={{ fontSize: 44, color: "#BDBAB2", mb: 1 }}
                  />
                  <Typography variant="h6" fontWeight={700} color="#141414">
                    No vendor stores found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {storeSearch
                      ? "No storefronts match your search."
                      : "Registered seller accounts will appear here."}
                  </Typography>
                </Paper>
              ) : (
                <Grid container spacing={2.5}>
                  {filteredSellers.map((seller) => {
                    const sName =
                      seller.sellerProfile?.storeName ||
                      `${seller.name}'s Store`;
                    const sDesc =
                      seller.sellerProfile?.storeDescription ||
                      "Independent CartHub vendor.";

                    return (
                      <Grid item xs={12} md={6} lg={4} key={seller._id}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            borderRadius: 3.5,
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EAE8E3",
                            transition: "border-color 0.2s",
                            "&:hover": { borderColor: "#6A1B1A" },
                          }}
                        >
                          <Box>
                            {/* Store Header */}
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                gap: 1.5,
                                mb: 1.5,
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
                                  sx={{
                                    width: 44,
                                    height: 44,
                                    bgcolor: "#6A1B1A",
                                    fontWeight: 800,
                                  }}
                                >
                                  {sName.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.6,
                                    }}
                                  >
                                    <Typography
                                      variant="subtitle1"
                                      fontWeight={800}
                                      color="#141414"
                                    >
                                      {sName}
                                    </Typography>
                                    <VerifiedOutlined
                                      sx={{ fontSize: 16, color: "#2E7D32" }}
                                    />
                                  </Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    display="block"
                                  >
                                    Owner: {seller.name}
                                  </Typography>
                                </Box>
                              </Box>

                              <Chip
                                label="ACTIVE"
                                size="small"
                                sx={{
                                  height: 22,
                                  fontSize: "0.66rem",
                                  fontWeight: 800,
                                  bgcolor: "#EDF7ED",
                                  color: "#1E4620",
                                }}
                              />
                            </Box>

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                mb: 2,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                minHeight: 40,
                              }}
                            >
                              {sDesc}
                            </Typography>

                            {/* Contact Row */}
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              sx={{ mb: 2 }}
                            >
                              {seller.email} • {seller.phoneNumber}
                            </Typography>
                          </Box>

                          <Box>
                            {/* Store Metrics Strip */}
                            <Box
                              sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3, 1fr)",
                                gap: 1,
                                p: 1.5,
                                mb: 2,
                                borderRadius: 2.5,
                                bgcolor: "#FAF9F6",
                                border: "1px solid #EAE8E3",
                                textAlign: "center",
                              }}
                            >
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight={800}
                                  color="#141414"
                                >
                                  {seller.productCount ?? 0}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontSize="0.68rem"
                                >
                                  Products
                                </Typography>
                              </Box>
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight={800}
                                  color="#141414"
                                >
                                  {seller.orderCount ?? 0}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontSize="0.68rem"
                                >
                                  Orders
                                </Typography>
                              </Box>
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  fontWeight={800}
                                  color="#6A1B1A"
                                >
                                  ₦
                                  {Number(
                                    seller.totalRevenue || 0
                                  ).toLocaleString()}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  fontSize="0.68rem"
                                >
                                  Sales
                                </Typography>
                              </Box>
                            </Box>

                            <Stack direction="row" spacing={1}>
                              <Button
                                fullWidth
                                variant="outlined"
                                size="small"
                                endIcon={<OpenInNew sx={{ fontSize: 15 }} />}
                                onClick={() =>
                                  navigate(`/store/${seller._id}`)
                                }
                                sx={{
                                  borderColor: "#141414",
                                  color: "#141414",
                                  fontWeight: 700,
                                  borderRadius: 2,
                                  "&:hover": {
                                    borderColor: "#6A1B1A",
                                    color: "#6A1B1A",
                                    bgcolor: "rgba(106, 27, 26, 0.04)",
                                  },
                                }}
                              >
                                Visit Storefront
                              </Button>
                              <Button
                                size="small"
                                onClick={() => {
                                  setVendorFilter(sName);
                                  setActiveTab(0);
                                }}
                                sx={{
                                  color: "#6A1B1A",
                                  fontWeight: 700,
                                  px: 1.5,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Orders
                              </Button>
                            </Stack>
                          </Box>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </>
          )}
        </Container>

        {/* --- ORDER DETAILS POPUP (DIALOG) --- */}
        <Dialog
          open={openDetails}
          onClose={handleCloseOrder}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3.5,
              border: "1px solid #EAE8E3",
            },
          }}
        >
          {activeOrder ? (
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
                    #{activeOrder._id}
                  </Typography>
                </Box>
                <IconButton onClick={handleCloseOrder} size="small">
                  <Close />
                </IconButton>
              </DialogTitle>

              <DialogContent dividers sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                  }}
                >
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={700}
                    >
                      ORDER PLACED
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="#141414">
                      {new Date(activeOrder.createdAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box textAlign="right">
                    {renderStatusPill(
                      getCurrentStatus(activeOrder.orderStatus)
                    )}
                  </Box>
                </Box>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    mb: 3,
                    bgcolor: "#FAF9F6",
                    border: "1px solid #EAE8E3",
                    borderRadius: 2.5,
                  }}
                >
                  <Box sx={{ display: "flex", gap: 1.2, mb: 0.5 }}>
                    <PersonOutline fontSize="small" sx={{ color: "#6A1B1A" }} />
                    <Box>
                      <Typography variant="body2" fontWeight={700}>
                        {activeOrder.user?.name || "Guest"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {activeOrder.user?.email}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 1.5 }} />

                  <Box sx={{ display: "flex", gap: 1.2, mb: 1.2 }}>
                    <PhoneOutlined fontSize="small" sx={{ color: "#6A1B1A" }} />
                    <Typography variant="body2" fontWeight={600}>
                      {activeOrder.addressId?.phoneNumber ||
                        activeOrder.addressId?.mobileNumber ||
                        "No phone provided"}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1.2 }}>
                    <LocationOnOutlined
                      fontSize="small"
                      sx={{ color: "#6A1B1A" }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {activeOrder.addressId ? (
                        <>
                          {activeOrder.addressId.address}
                          <br />
                          {activeOrder.addressId.city},{" "}
                          {activeOrder.addressId.country}{" "}
                          {activeOrder.addressId.postalCode}
                        </>
                      ) : (
                        "Shipping address not available"
                      )}
                    </Typography>
                  </Box>
                </Paper>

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
                  ORDERED ITEMS ({activeOrder.items.length})
                </Typography>

                <Stack spacing={1.5} sx={{ mb: 3 }}>
                  {activeOrder.items.map((item, index) => {
                    const thumb =
                      (item.productId?.images?.length > 0
                        ? item.productId.images[0].img
                        : null) || item.productId?.image;
                    const storeName = getItemVendorName(item);

                    return (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          p: 1.5,
                          borderRadius: 2,
                          border: "1px solid #F0EEE9",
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
                              width: 48,
                              height: 48,
                              bgcolor: "#F7F6F2",
                              border: "1px solid #EAE8E3",
                            }}
                          >
                            <Inventory2Outlined sx={{ color: "#888" }} />
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={700}>
                              {item.productId?.name ||
                                "Product Info Unavailable"}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                            >
                              Qty: {item.purchasedQty} × ₦
                              {Number(item.payablePrice || 0).toLocaleString()}
                            </Typography>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.75,
                                mt: 0.5,
                              }}
                            >
                              <Chip
                                label={storeName}
                                size="small"
                                sx={{
                                  height: 19,
                                  fontSize: "0.65rem",
                                  fontWeight: 700,
                                  bgcolor: "#F7F6F2",
                                  border: "1px solid #E5E2DC",
                                }}
                              />
                              {item.itemStatus &&
                                renderStatusPill(item.itemStatus)}
                            </Box>
                          </Box>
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

                <Divider sx={{ my: 2 }} />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    <ReceiptLongOutlined sx={{ color: "#6A1B1A" }} />
                    <Box>
                      <Typography
                        variant="caption"
                        display="block"
                        color="text.secondary"
                        fontWeight={700}
                      >
                        PAYMENT
                      </Typography>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{ textTransform: "uppercase" }}
                      >
                        {activeOrder.paymentType} ({activeOrder.paymentStatus})
                      </Typography>
                    </Box>
                  </Box>
                  <Box textAlign="right">
                    <Typography
                      variant="caption"
                      display="block"
                      color="text.secondary"
                      fontWeight={700}
                    >
                      TOTAL PAID
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#6A1B1A">
                      ₦{Number(activeOrder.totalAmount || 0).toLocaleString()}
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
                  onClick={handleCloseOrder}
                  variant="outlined"
                  sx={{
                    borderColor: "#141414",
                    color: "#141414",
                    fontWeight: 600,
                  }}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          ) : (
            <Box sx={{ p: 6, textAlign: "center" }}>
              <CircularProgress sx={{ color: "#6A1B1A" }} />
            </Box>
          )}
        </Dialog>
      </Box>
    </Layout>
  );
};

export default AdminDashboard;