import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getAddress,
  addAddress,
  deleteAddress,
} from "../../actions/address.Action";
import { getOrders } from "../../actions/order.Action";
import { becomeSeller } from "../../actions/auth.Action";
import Layout from "../../components/layout";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Avatar,
  Divider,
  Chip,
  IconButton,
  CircularProgress,
  Container,
  Stack,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  PersonOutline,
  LocationOnOutlined,
  Add,
  DeleteOutline,
  HomeOutlined,
  WorkOutline,
  PhoneOutlined,
  MailOutline,
  ShoppingBagOutlined,
  LocalMallOutlined,
  ChevronRight,
  DashboardOutlined,
  StorefrontOutlined,
  Close,
} from "@mui/icons-material";

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const auth = useSelector((state) => state.auth);
  const userAddress = useSelector((state) => state.address);
  const orderState = useSelector((state) => state.order);

  const role = auth.user?.role || "user";
  const isAdmin = role === "admin";
  const isSeller = role === "seller";

  // Address Form State
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [formError, setFormError] = useState("");

  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [locality, setLocality] = useState("");
  const [address, setAddress] = useState("");
  const [cityDistrictTown, setCityDistrictTown] = useState("");
  const [state, setState] = useState("");
  const [landmark, setLandmark] = useState("");
  const [addressType, setAddressType] = useState("home");

  // Become a Seller Modal State
  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [sellerSubmitting, setSellerSubmitting] = useState(false);
  const [sellerError, setSellerError] = useState("");

  useEffect(() => {
    if (auth.authenticate) {
      dispatch(getAddress());
      if (!isAdmin) {
        dispatch(getOrders());
      }
    }
  }, [auth.authenticate, isAdmin, dispatch]);

  const resetForm = () => {
    setName("");
    setMobileNumber("");
    setPinCode("");
    setLocality("");
    setAddress("");
    setCityDistrictTown("");
    setState("");
    setLandmark("");
    setAddressType("home");
    setFormError("");
  };

  const onAddressSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (
      !name.trim() ||
      !mobileNumber.trim() ||
      !address.trim() ||
      !cityDistrictTown.trim()
    ) {
      setFormError(
        "Please fill in your name, phone number, street address, and city.",
      );
      return;
    }

    const payload = {
      address: {
        name: name.trim(),
        mobileNumber: mobileNumber.trim(),
        pinCode: pinCode.trim(),
        locality: locality.trim(),
        address: address.trim(),
        cityDistrictTown: cityDistrictTown.trim(),
        state: state.trim(),
        landmark: landmark.trim(),
        addressType,
      },
    };
    dispatch(addAddress(payload));
    setShowAddressForm(false);
    resetForm();
  };

  const handleDelete = (addressId) => {
    if (window.confirm("Remove this saved address?")) {
      dispatch(deleteAddress({ addressId }));
    }
  };

  const handleBecomeSellerSubmit = async (e) => {
    e.preventDefault();
    setSellerError("");

    if (!storeName.trim()) {
      setSellerError("Please enter a store name.");
      return;
    }

    try {
      setSellerSubmitting(true);
      await dispatch(
        becomeSeller({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
        }),
      );
      setSellerSubmitting(false);
      setSellerModalOpen(false);
      navigate("/seller/dashboard");
    } catch (err) {
      setSellerSubmitting(false);
      setSellerError(err.message || "Could not create seller store.");
    }
  };

  const savedAddresses = userAddress.address || [];
  const totalOrders = orderState.orders ? orderState.orders.length : 0;

  const renderAddressForm = () => (
    <Paper
      component="form"
      onSubmit={onAddressSubmit}
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 4 },
        mb: 4,
        border: "1px solid #EAE8E3",
        borderRadius: 3.5,
        bgcolor: "#FFFFFF",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={800} color="#141414">
            Add Delivery Address
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Save an address for faster checkout
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={() => {
            setShowAddressForm(false);
            resetForm();
          }}
        >
          <Close fontSize="small" />
        </IconButton>
      </Box>

      {formError && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {formError}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2.5,
        }}
      >
        <TextField
          label="Full Name"
          placeholder="Recipient's full name"
          fullWidth
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Mobile Number"
          placeholder="0801 234 5678"
          fullWidth
          required
          value={mobileNumber}
          onChange={(e) => setMobileNumber(e.target.value)}
        />
        <TextField
          label="Postal / Pin Code"
          placeholder="e.g. 930001"
          fullWidth
          value={pinCode}
          onChange={(e) => setPinCode(e.target.value)}
        />
        <TextField
          label="Locality / Area"
          placeholder="e.g. Rayfield"
          fullWidth
          value={locality}
          onChange={(e) => setLocality(e.target.value)}
        />
        <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
          <TextField
            label="Street Address"
            placeholder="House number, street name, apartment..."
            fullWidth
            required
            multiline
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
          gap: 2.5,
          mt: 2.5,
        }}
      >
        <TextField
          label="City / District / Town"
          fullWidth
          required
          value={cityDistrictTown}
          onChange={(e) => setCityDistrictTown(e.target.value)}
        />
        <TextField
          label="State"
          fullWidth
          value={state}
          onChange={(e) => setState(e.target.value)}
        />
        <TextField
          label="Landmark (Optional)"
          placeholder="Nearest bus stop or landmark"
          fullWidth
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
        />
      </Box>

      <Box sx={{ mt: 3 }}>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            mb: 1,
            fontWeight: 700,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "#666",
          }}
        >
          Address Label
        </Typography>
        <Stack direction="row" spacing={1.5}>
          {[
            {
              value: "home",
              label: "Home",
              icon: <HomeOutlined fontSize="small" />,
            },
            {
              value: "work",
              label: "Work",
              icon: <WorkOutline fontSize="small" />,
            },
          ].map((option) => {
            const active = addressType === option.value;
            return (
              <Chip
                key={option.value}
                icon={option.icon}
                label={option.label}
                clickable
                onClick={() => setAddressType(option.value)}
                sx={{
                  px: 1,
                  height: 36,
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: active ? "#6A1B1A" : "#FAF9F6",
                  color: active ? "#FFFFFF" : "#141414",
                  border: active ? "1px solid #6A1B1A" : "1px solid #E0DDD7",
                  "& .MuiChip-icon": {
                    color: active ? "#FFFFFF" : "#666",
                  },
                  "&:hover": {
                    bgcolor: active ? "#4A100F" : "#EFECE6",
                  },
                }}
              />
            );
          })}
        </Stack>
      </Box>

      <Box sx={{ mt: 4, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
        <Button
          type="submit"
          variant="contained"
          size="large"
          sx={{
            bgcolor: "#6A1B1A",
            px: 4,
            fontWeight: 700,
            borderRadius: 2.5,
            "&:hover": { bgcolor: "#4A100F" },
          }}
        >
          Save Address
        </Button>
        <Button
          variant="outlined"
          size="large"
          onClick={() => {
            setShowAddressForm(false);
            resetForm();
          }}
          sx={{
            borderColor: "#D0CCC3",
            color: "#141414",
            fontWeight: 600,
            borderRadius: 2.5,
            "&:hover": { borderColor: "#141414", bgcolor: "#FAF9F6" },
          }}
        >
          Cancel
        </Button>
      </Box>
    </Paper>
  );

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "88vh", py: { xs: 3, md: 4 } }}>
        <Container maxWidth="md">
          {/* --- 1. EDITORIAL PROFILE HEADER CARD --- */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3.5,
              overflow: "hidden",
              border: "1px solid #EAE8E3",
              bgcolor: "#FFFFFF",
              mb: 3,
            }}
          >
            {/* Dark Obsidian Cover Banner */}
            <Box
              sx={{
                height: { xs: 84, sm: 104 },
                bgcolor: "#141414",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  top: "-40%",
                  right: "-10%",
                  width: 340,
                  height: 340,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(106,27,26,0.65) 0%, rgba(20,20,20,0) 70%)",
                }}
              />
            </Box>

            <Box
              sx={{
                px: { xs: 2.5, sm: 4 },
                pb: { xs: 3, sm: 3.5 },
                mt: { xs: -4.5, sm: -5.5 },
                display: "flex",
                alignItems: { xs: "flex-start", sm: "flex-end" },
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 1.5, sm: 3 },
                position: "relative",
                zIndex: 1,
              }}
            >
              <Avatar
                sx={{
                  width: { xs: 84, sm: 100 },
                  height: { xs: 84, sm: 100 },
                  border: "4px solid #FFFFFF",
                  bgcolor: "#6A1B1A",
                  color: "#FFFFFF",
                  fontSize: { xs: 34, sm: 42 },
                  fontWeight: 800,
                  boxShadow: "0 6px 18px rgba(20, 20, 20, 0.12)",
                }}
              >
                {auth.user?.name ? (
                  auth.user.name.charAt(0).toUpperCase()
                ) : (
                  <PersonOutline fontSize="large" />
                )}
              </Avatar>

              <Box sx={{ flex: 1, pb: 0.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1.2,
                    mb: 0.6,
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: "#141414",
                      fontSize: { xs: "1.4rem", sm: "1.75rem" },
                      lineHeight: 1.2,
                    }}
                  >
                    {auth.user?.name || "Account Holder"}
                  </Typography>
                  <Chip
                    label={role.toUpperCase()}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      bgcolor: isAdmin || isSeller ? "#6A1B1A" : "#EFECE6",
                      color: isAdmin || isSeller ? "#FFFFFF" : "#141414",
                      borderRadius: 1.5,
                    }}
                  />
                  {isSeller && auth.user?.sellerProfile?.storeName && (
                    <Chip
                      icon={<StorefrontOutlined sx={{ fontSize: 14 }} />}
                      label={auth.user.sellerProfile.storeName}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        bgcolor: "#FAF9F6",
                        border: "1px solid #EAE8E3",
                        color: "#141414",
                        "& .MuiChip-icon": { color: "#6A1B1A" },
                      }}
                    />
                  )}
                </Box>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={{ xs: 0.5, sm: 2.5 }}
                  sx={{ color: "text.secondary" }}
                >
                  {auth.user?.email && (
                    <Typography
                      variant="body2"
                      sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                    >
                      <MailOutline sx={{ fontSize: 16, color: "#6A1B1A" }} />
                      {auth.user.email}
                    </Typography>
                  )}
                  {auth.user?.phoneNumber && (
                    <Typography
                      variant="body2"
                      sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                    >
                      <PhoneOutlined sx={{ fontSize: 16, color: "#6A1B1A" }} />
                      {auth.user.phoneNumber}
                    </Typography>
                  )}
                </Stack>
              </Box>
            </Box>
          </Paper>

          {/* --- 2. BECOME A SELLER CTA BANNER (For regular buyers) --- */}
          {role === "user" && (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                mb: 3,
                borderRadius: 3.5,
                bgcolor: "#141414",
                color: "#FFFFFF",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2.5,
                    bgcolor: "rgba(106, 27, 26, 0.45)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <StorefrontOutlined />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight={800}>
                    Open Your Seller Storefront
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#C5C2BC" }}>
                    List your products, manage inventory, and fulfill orders on
                    the marketplace.
                  </Typography>
                </Box>
              </Box>

              <Button
                variant="contained"
                onClick={() => setSellerModalOpen(true)}
                sx={{
                  bgcolor: "#6A1B1A",
                  fontWeight: 700,
                  px: 3,
                  py: 1.1,
                  borderRadius: 2.5,
                  flexShrink: 0,
                  "&:hover": { bgcolor: "#8A2423" },
                }}
              >
                Become a Seller
              </Button>
            </Paper>
          )}

          {/* --- 3. FULL-WIDTH QUICK NAVIGATION STRIP --- */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: isAdmin ? "1fr" : isSeller ? "1fr 1fr 1fr" : "1fr 1fr",
              },
              gap: 2.5,
              mb: 4,
            }}
          >
            {isSeller && (
              <Paper
                elevation={0}
                onClick={() => navigate("/seller/dashboard")}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: "#FFFFFF",
                  border: "1.5px solid #6A1B1A",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 20px rgba(106, 27, 26, 0.1)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: 2.5,
                      bgcolor: "#6A1B1A",
                      color: "#FFFFFF",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <StorefrontOutlined />
                  </Box>
                  <Box>
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      color="#141414"
                    >
                      Seller Studio
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Manage store & orders
                    </Typography>
                  </Box>
                </Box>

                <ChevronRight sx={{ color: "#6A1B1A" }} />
              </Paper>
            )}

            <Paper
              elevation={0}
              onClick={() => navigate(isAdmin ? "/admin/dashboard" : "/orders")}
              sx={{
                p: 2.5,
                borderRadius: 3,
                bgcolor: "#FFFFFF",
                border: "1px solid #EAE8E3",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  borderColor: "#6A1B1A",
                  boxShadow: "0 8px 20px rgba(20, 20, 20, 0.05)",
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2.5,
                    bgcolor: "#F7F6F2",
                    border: "1px solid #EAE8E3",
                    color: "#6A1B1A",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {isAdmin ? <DashboardOutlined /> : <ShoppingBagOutlined />}
                </Box>
                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    color="#141414"
                  >
                    {isAdmin ? "Admin Dashboard" : "My Orders"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {isAdmin
                      ? "Manage store orders & revenue"
                      : `${totalOrders} ${
                          totalOrders === 1 ? "order" : "orders"
                        } placed`}
                  </Typography>
                </Box>
              </Box>

              <ChevronRight sx={{ color: "#6A1B1A" }} />
            </Paper>

            {!isAdmin && (
              <Paper
                elevation={0}
                onClick={() => navigate("/cart")}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EAE8E3",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    borderColor: "#6A1B1A",
                    boxShadow: "0 8px 20px rgba(20, 20, 20, 0.05)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: 2.5,
                      bgcolor: "#F7F6F2",
                      border: "1px solid #EAE8E3",
                      color: "#141414",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <LocalMallOutlined />
                  </Box>
                  <Box>
                    <Typography
                      variant="subtitle1"
                      fontWeight={700}
                      color="#141414"
                    >
                      Shopping Bag
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Review items for checkout
                    </Typography>
                  </Box>
                </Box>

                <ChevronRight sx={{ color: "#888" }} />
              </Paper>
            )}
          </Box>

          {/* --- 4. SAVED ADDRESSES SECTION --- */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: { xs: "wrap", sm: "nowrap" },
              gap: 2,
              mb: 3,
            }}
          >
            <Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: 800, color: "#141414" }}
              >
                Saved Addresses
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Manage your default shipping destinations
              </Typography>
            </Box>

            {!showAddressForm && (
              <Button
                startIcon={<Add />}
                variant="contained"
                onClick={() => setShowAddressForm(true)}
                sx={{
                  flexShrink: 0,
                  bgcolor: "#6A1B1A",
                  fontWeight: 700,
                  borderRadius: 2.5,
                  px: 2.5,
                  py: 1.1,
                  "&:hover": { bgcolor: "#4A100F" },
                }}
              >
                Add New Address
              </Button>
            )}
          </Box>

          {showAddressForm ? (
            renderAddressForm()
          ) : userAddress.loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress sx={{ color: "#6A1B1A" }} />
            </Box>
          ) : savedAddresses.length > 0 ? (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2.5,
              }}
            >
              {savedAddresses.map((adr, index) => {
                const type = (adr.addressType || "home").toLowerCase();
                const phone = adr.mobileNumber || adr.phoneNumber;
                const city = adr.cityDistrictTown || adr.city;
                const code = adr.pinCode || adr.postalCode;
                const region = adr.state || adr.country;

                return (
                  <Paper
                    key={adr._id || index}
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EAE8E3",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transition: "all 0.22s ease",
                      "&:hover": {
                        borderColor: "#D0CCC3",
                        boxShadow: "0 10px 24px rgba(20, 20, 20, 0.05)",
                      },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 2,
                        }}
                      >
                        <Chip
                          icon={
                            type === "work" ? (
                              <WorkOutline sx={{ fontSize: 15 }} />
                            ) : (
                              <HomeOutlined sx={{ fontSize: 15 }} />
                            )
                          }
                          label={type}
                          size="small"
                          sx={{
                            textTransform: "capitalize",
                            bgcolor: type === "work" ? "#EFECE6" : "#FDF2F2",
                            color: type === "work" ? "#141414" : "#6A1B1A",
                            fontWeight: 700,
                            fontSize: "0.72rem",
                            borderRadius: 1.5,
                            "& .MuiChip-icon": {
                              color: type === "work" ? "#141414" : "#6A1B1A",
                            },
                          }}
                        />

                        <IconButton
                          size="small"
                          onClick={() => handleDelete(adr._id)}
                          sx={{
                            color: "#999",
                            "&:hover": {
                              color: "#D32F2F",
                              bgcolor: "rgba(211, 47, 47, 0.08)",
                            },
                          }}
                        >
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Box>

                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        color="#141414"
                        sx={{ mb: 0.4 }}
                      >
                        {adr.name}
                      </Typography>

                      {phone && (
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{
                            mb: 2,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            color: "#555",
                          }}
                        >
                          <PhoneOutlined
                            sx={{ fontSize: 15, color: "#6A1B1A" }}
                          />
                          {phone}
                        </Typography>
                      )}
                    </Box>

                    <Box>
                      <Divider sx={{ mb: 1.75 }} />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.65 }}
                      >
                        {adr.address}
                        {adr.locality ? `, ${adr.locality}` : ""}
                        <br />
                        {[city, region].filter(Boolean).join(", ")}
                        {code ? ` — ${code}` : ""}
                      </Typography>
                      {adr.landmark && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          Landmark: {adr.landmark}
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                );
              })}
            </Box>
          ) : (
            <Paper
              elevation={0}
              sx={{
                py: 7,
                px: 3,
                textAlign: "center",
                borderRadius: 3.5,
                border: "1.5px dashed #D0CCC3",
                bgcolor: "#FFFFFF",
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  bgcolor: "#F7F6F2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mx: "auto",
                  mb: 2,
                }}
              >
                <LocationOnOutlined sx={{ fontSize: 30, color: "#6A1B1A" }} />
              </Box>
              <Typography
                variant="h6"
                fontWeight={800}
                color="#141414"
                gutterBottom
              >
                No saved addresses yet
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ maxWidth: 360, mx: "auto", mb: 3 }}
              >
                Add a delivery address now so you can breeze through checkout on
                your next order.
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setShowAddressForm(true)}
                sx={{
                  bgcolor: "#6A1B1A",
                  fontWeight: 700,
                  px: 3,
                  borderRadius: 2.5,
                  "&:hover": { bgcolor: "#4A100F" },
                }}
              >
                Add Address
              </Button>
            </Paper>
          )}
        </Container>

        {/* --- BECOME A SELLER SETUP MODAL --- */}
        <Dialog
          open={sellerModalOpen}
          onClose={() => !sellerSubmitting && setSellerModalOpen(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            component: "form",
            onSubmit: handleBecomeSellerSubmit,
            sx: {
              borderRadius: 3.5,
              border: "1px solid #EAE8E3",
            },
          }}
        >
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
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <StorefrontOutlined sx={{ color: "#6A1B1A" }} />
              <Typography variant="h6" fontWeight={800} color="#141414">
                Launch Your Store
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => setSellerModalOpen(false)}
              disabled={sellerSubmitting}
            >
              <Close fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 2.5 }}>
            {sellerError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {sellerError}
              </Alert>
            )}

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Choose a storefront name that shoppers will see on your product
              listings.
            </Typography>

            <Stack spacing={2}>
              <TextField
                label="Store Name"
                placeholder="e.g. Atelier Lagos"
                fullWidth
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
              <TextField
                label="Store Bio / Description (Optional)"
                placeholder="Tell customers what you specialize in..."
                fullWidth
                multiline
                rows={3}
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
              />
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              bgcolor: "#FAF9F6",
              borderTop: "1px solid #EAE8E3",
            }}
          >
            <Button
              type="button"
              onClick={() => setSellerModalOpen(false)}
              disabled={sellerSubmitting}
              sx={{ color: "#666", fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={sellerSubmitting}
              sx={{
                bgcolor: "#6A1B1A",
                fontWeight: 700,
                px: 3,
                borderRadius: 2,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              {sellerSubmitting ? "Activating..." : "Activate Store"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default Profile;
