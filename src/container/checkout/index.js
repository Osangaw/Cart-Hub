import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Divider,
  Container,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Avatar,
  Badge,
  CircularProgress,
  Step,
  Stepper,
  StepLabel,
  Radio,
  RadioGroup,
  IconButton,
  Tooltip,
  Stack,
  Alert,
  Chip,
} from "@mui/material";
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  LocalShippingOutlined as ShippingIcon,
  PaymentOutlined as PaymentIcon,
  LockOutlined as LockIcon,
  HomeOutlined as HomeIcon,
  PhoneOutlined as PhoneIcon,
  PaymentsOutlined as MoneyIcon,
  CreditCardOutlined as CreditCardIcon,
  ArrowBack as ArrowBackIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Layout from "../../components/layout";
import PaystackPayment from "../../components/paystackPayment";

import {
  addAddress,
  deleteAddress,
  getAddress,
  updateAddress,
} from "../../actions/address.Action";
import { getCartItems } from "../../actions/cart.Action";
import { addOrder } from "../../actions/order.Action";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // --- REDUX STATE ---
  const auth = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart);
  const addressState = useSelector((state) => state.address);
  const orderState = useSelector((state) => state.order);

  // --- LOCAL STATE ---
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentOption, setPaymentOption] = useState("card");
  const [open, setOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [modalError, setModalError] = useState("");

  // Editing Logic
  const [isEditing, setIsEditing] = useState(false);
  const [editAddressId, setEditAddressId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    phoneNumber: "",
    postalCode: "",
    country: "Nigeria",
  });

  // --- 1. INITIALIZATION ---
  useEffect(() => {
    if (!auth.authenticate) {
      navigate("/signin", { state: { from: "/checkout" } });
      return;
    }
    dispatch(getAddress());
    dispatch(getCartItems());
  }, [auth.authenticate, dispatch, navigate]);

  // --- 2. SELECT DEFAULT ADDRESS ---
  useEffect(() => {
    const addresses = addressState.address || [];
    if (addresses.length > 0) {
      const stillExists = addresses.some((a) => a._id === selectedAddressId);
      if (!selectedAddressId || !stillExists) {
        setSelectedAddressId(addresses[0]._id);
      }
    } else {
      setSelectedAddressId("");
    }
  }, [addressState.address, selectedAddressId]);

  // --- 3. REDIRECT ON SUCCESS ---
  useEffect(() => {
    if (orderState.placedOrderId) {
      navigate("/orders");
    }
  }, [orderState.placedOrderId, navigate]);

  // --- CALCULATIONS ---
  const getProduct = (item) => {
    const product = item.productId || item.product || {};
    const thumb =
      (product.images && product.images.length > 0
        ? product.images[0].img
        : null) ||
      product.image ||
      "https://via.placeholder.com/60?text=Item";

    return {
      _id: product._id,
      name: product.name || "Unknown Item",
      price: Number(product.price || 0),
      image: thumb,
      qty: Number(item.quantity || 1),
    };
  };

  const cartItems = cart.cartItems || [];
  const totalAmount = cartItems.reduce((acc, item) => {
    const p = getProduct(item);
    return acc + p.price * p.qty;
  }, 0);

  const totalUnits = cartItems.reduce(
    (sum, item) => sum + getProduct(item).qty,
    0
  );

  // --- ADDRESS DIALOG HANDLERS ---
  const handleOpenAdd = () => {
    setFormData({
      name: "",
      address: "",
      city: "",
      phoneNumber: "",
      postalCode: "",
      country: "Nigeria",
    });
    setModalError("");
    setIsEditing(false);
    setEditAddressId(null);
    setOpen(true);
  };

  const handleOpenEdit = (addr, e) => {
    e.stopPropagation();
    setFormData({
      name: addr.name || "",
      address: addr.address || "",
      city: addr.city || addr.cityDistrictTown || "",
      phoneNumber: addr.phoneNumber || addr.mobileNumber || "",
      postalCode: addr.postalCode || addr.pinCode || "",
      country: addr.country || addr.state || "Nigeria",
    });
    setModalError("");
    setIsEditing(true);
    setEditAddressId(addr._id);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setIsEditing(false);
    setModalError("");
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSaveAddress = (e) => {
    e.preventDefault();
    setModalError("");

    if (
      !formData.name.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.phoneNumber.trim()
    ) {
      setModalError("Please complete name, street address, city, and phone.");
      return;
    }

    if (isEditing) {
      dispatch(updateAddress({ ...formData, _id: editAddressId }));
    } else {
      dispatch(addAddress(formData));
    }
    setOpen(false);
  };

  const handleDeleteAddress = (id, e) => {
    e.stopPropagation();
    if (window.confirm("Remove this delivery address?")) {
      dispatch(deleteAddress({ addressId: id }));
    }
  };

  // --- ORDER SUBMISSION HANDLERS ---
  const buildOrderItems = () =>
    cartItems.map((item) => {
      const product = item.productId || item.product;
      return {
        productId: product._id,
        payablePrice: product.price,
        purchasedQty: item.quantity,
      };
    });

  const onConfirmCOD = () => {
    setCheckoutError("");
    if (!selectedAddressId) {
      setCheckoutError("Please select or add a delivery address to continue.");
      return;
    }

    dispatch(
      addOrder({
        addressId: selectedAddressId,
        totalAmount,
        items: buildOrderItems(),
        paymentType: "cod",
        paymentStatus: "pending",
      })
    );
  };

  const onPaystackSuccess = (reference) => {
    setCheckoutError("");
    if (!selectedAddressId) {
      setCheckoutError("Please select or add a delivery address to continue.");
      return;
    }

    const refString = reference?.reference || reference;
    if (!refString) {
      setCheckoutError(
        "Payment verification failed: could not retrieve transaction reference."
      );
      return;
    }

    dispatch(
      addOrder({
        addressId: selectedAddressId,
        totalAmount,
        items: buildOrderItems(),
        paymentType: "card",
        paymentInfo: {
          reference: refString,
          status: "success",
        },
      })
    );
  };

  if (addressState.loading || orderState.loading) {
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
            Preparing secure checkout...
          </Typography>
        </Box>
      </Layout>
    );
  }

  const steps = ["Bag", "Shipping & Payment", "Confirmation"];
  const savedAddresses = addressState.address || [];

  return (
    <Layout>
      <Box sx={{ minHeight: "90vh", bgcolor: "#FAF9F6", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* TOP NAVIGATION & STEPPER */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2,
              mb: 4,
            }}
          >
            <Box>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate("/cart")}
                sx={{
                  color: "#666",
                  px: 0,
                  mb: 0.5,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "transparent", color: "#141414" },
                }}
              >
                Back to Shopping Bag
              </Button>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#141414",
                  fontSize: { xs: "1.6rem", md: "2rem" },
                }}
              >
                Checkout
              </Typography>
            </Box>

            <Box sx={{ width: { xs: "100%", md: 420 } }}>
              <Stepper activeStep={1} alternativeLabel>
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
                      <Typography variant="caption" fontWeight={700}>
                        {label}
                      </Typography>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </Box>
          </Box>

          {checkoutError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
              {checkoutError}
            </Alert>
          )}

          {/* MAIN TWO-COLUMN CHECKOUT GRID */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 390px" },
              gap: 4,
              alignItems: "start",
            }}
          >
            {/* LEFT COLUMN: SHIPPING & PAYMENT */}
            <Stack spacing={4}>
              {/* 1. SHIPPING ADDRESS SECTION */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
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
                    mb: 2.5,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    <ShippingIcon sx={{ color: "#6A1B1A" }} />
                    <Box>
                      <Typography
                        variant="h6"
                        fontWeight={800}
                        color="#141414"
                        lineHeight={1.2}
                      >
                        Delivery Address
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Select where you would like your order delivered
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleOpenAdd}
                    sx={{
                      color: "#6A1B1A",
                      fontWeight: 700,
                      borderRadius: 2,
                      "&:hover": { bgcolor: "rgba(106, 27, 26, 0.06)" },
                    }}
                  >
                    New Address
                  </Button>
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr._id;
                    const city = addr.city || addr.cityDistrictTown;
                    const region = addr.state || addr.country;
                    const phone = addr.phoneNumber || addr.mobileNumber;
                    const code = addr.postalCode || addr.pinCode;

                    return (
                      <Box
                        key={addr._id}
                        onClick={() => {
                          setSelectedAddressId(addr._id);
                          setCheckoutError("");
                        }}
                        sx={{
                          p: 2.5,
                          cursor: "pointer",
                          borderRadius: 3,
                          border: isSelected
                            ? "2px solid #6A1B1A"
                            : "1px solid #EAE8E3",
                          bgcolor: isSelected
                            ? "rgba(106, 27, 26, 0.03)"
                            : "#FAF9F6",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: isSelected ? "#6A1B1A" : "#C5C1B8",
                          },
                        }}
                      >
                        <Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 1,
                              mb: 1.25,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                minWidth: 0,
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: isSelected ? "#6A1B1A" : "#EFECE6",
                                  color: isSelected ? "#FFFFFF" : "#141414",
                                }}
                              >
                                <HomeIcon sx={{ fontSize: 16 }} />
                              </Avatar>
                              <Typography
                                fontWeight={800}
                                variant="subtitle2"
                                color="#141414"
                                noWrap
                              >
                                {addr.name || "Saved Address"}
                              </Typography>
                            </Box>

                            {isSelected && (
                              <CheckCircleIcon
                                sx={{
                                  fontSize: 18,
                                  color: "#6A1B1A",
                                  flexShrink: 0,
                                }}
                              />
                            )}
                          </Box>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1.25, lineHeight: 1.5 }}
                          >
                            {addr.address}
                            {addr.locality ? `, ${addr.locality}` : ""}
                            <br />
                            {[city, region].filter(Boolean).join(", ")}
                            {code ? ` (${code})` : ""}
                          </Typography>

                          {phone && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.75,
                              }}
                            >
                              <PhoneIcon
                                sx={{ fontSize: 15, color: "#6A1B1A" }}
                              />
                              <Typography
                                variant="caption"
                                fontWeight={700}
                                color="#141414"
                              >
                                {phone}
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        {/* EDIT & DELETE ACTIONS */}
                        <Box
                          sx={{
                            mt: 1.75,
                            pt: 1,
                            borderTop: "1px dashed #E0DDD7",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          <Tooltip title="Edit Address">
                            <IconButton
                              size="small"
                              onClick={(e) => handleOpenEdit(addr, e)}
                              sx={{
                                color: "#555",
                                "&:hover": {
                                  color: "#141414",
                                  bgcolor: "#EFECE6",
                                },
                              }}
                            >
                              <EditIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Address">
                            <IconButton
                              size="small"
                              onClick={(e) => handleDeleteAddress(addr._id, e)}
                              sx={{
                                color: "#888",
                                "&:hover": {
                                  color: "#D32F2F",
                                  bgcolor: "rgba(211, 47, 47, 0.08)",
                                },
                              }}
                            >
                              <DeleteIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    );
                  })}

                  {/* ADD NEW ADDRESS TILE */}
                  <Button
                    onClick={handleOpenAdd}
                    sx={{
                      minHeight: 168,
                      border: "1.5px dashed #CFCBC2",
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      color: "#555",
                      bgcolor: "#FAF9F6",
                      "&:hover": {
                        borderColor: "#6A1B1A",
                        color: "#6A1B1A",
                        bgcolor: "rgba(106, 27, 26, 0.03)",
                      },
                    }}
                  >
                    <AddIcon sx={{ fontSize: 32 }} />
                    <Typography variant="subtitle2" fontWeight={700}>
                      Add New Address
                    </Typography>
                  </Button>
                </Box>
              </Paper>

              {/* 2. PAYMENT METHOD SECTION */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3.5,
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EAE8E3",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.2,
                    mb: 2.5,
                  }}
                >
                  <PaymentIcon sx={{ color: "#6A1B1A" }} />
                  <Box>
                    <Typography
                      variant="h6"
                      fontWeight={800}
                      color="#141414"
                      lineHeight={1.2}
                    >
                      Payment Method
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Choose how you would like to pay for this order
                    </Typography>
                  </Box>
                </Box>

                <RadioGroup
                  name="paymentMethod"
                  value={paymentOption}
                  onChange={(e) => setPaymentOption(e.target.value)}
                >
                  <Stack spacing={1.5}>
                    {/* Paystack Card Option */}
                    <Box
                      onClick={() => setPaymentOption("card")}
                      sx={{
                        p: 2,
                        cursor: "pointer",
                        borderRadius: 2.5,
                        border:
                          paymentOption === "card"
                            ? "2px solid #6A1B1A"
                            : "1px solid #EAE8E3",
                        bgcolor:
                          paymentOption === "card"
                            ? "rgba(106, 27, 26, 0.03)"
                            : "#FAF9F6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Radio
                          checked={paymentOption === "card"}
                          value="card"
                          sx={{
                            color: "#6A1B1A",
                            "&.Mui-checked": { color: "#6A1B1A" },
                          }}
                        />
                        <Box
                          sx={{
                            ml: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <CreditCardIcon sx={{ color: "#6A1B1A" }} />
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              Pay Online with Card (Paystack)
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Instant confirmation • Cards, Bank Transfer &amp;
                              USSD
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <Chip
                        label="INSTANT"
                        size="small"
                        sx={{
                          display: { xs: "none", sm: "flex" },
                          height: 22,
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          bgcolor: "#EFECE6",
                          color: "#141414",
                        }}
                      />
                    </Box>

                    {/* Cash on Delivery Option */}
                    <Box
                      onClick={() => setPaymentOption("cod")}
                      sx={{
                        p: 2,
                        cursor: "pointer",
                        borderRadius: 2.5,
                        border:
                          paymentOption === "cod"
                            ? "2px solid #6A1B1A"
                            : "1px solid #EAE8E3",
                        bgcolor:
                          paymentOption === "cod"
                            ? "rgba(106, 27, 26, 0.03)"
                            : "#FAF9F6",
                        display: "flex",
                        alignItems: "center",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <Radio
                        checked={paymentOption === "cod"}
                        value="cod"
                        sx={{
                          color: "#6A1B1A",
                          "&.Mui-checked": { color: "#6A1B1A" },
                        }}
                      />
                      <Box
                        sx={{
                          ml: 1,
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <MoneyIcon sx={{ color: "#2E7D32" }} />
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}>
                            Cash on Delivery
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Pay with cash or transfer upon delivery
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Stack>
                </RadioGroup>
              </Paper>
            </Stack>

            {/* RIGHT COLUMN: STICKY ORDER SUMMARY */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3.5 },
                borderRadius: 3.5,
                position: { md: "sticky" },
                top: { md: 96 },
                border: "1px solid #EAE8E3",
                bgcolor: "#FFFFFF",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6" fontWeight={800} color="#141414">
                  Order Summary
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

              {/* Compact Items List */}
              <Box
                sx={{
                  bgcolor: "#FAF9F6",
                  border: "1px solid #F0EEE9",
                  p: 2,
                  borderRadius: 2.5,
                  mb: 2.5,
                  maxHeight: 280,
                  overflowY: "auto",
                }}
              >
                <Stack spacing={1.5}>
                  {cartItems.map((item, index) => {
                    const p = getProduct(item);
                    return (
                      <Box
                        key={p._id || index}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            minWidth: 0,
                          }}
                        >
                          <Badge
                            badgeContent={p.qty}
                            sx={{
                              "& .MuiBadge-badge": {
                                bgcolor: "#6A1B1A",
                                color: "#FFFFFF",
                                fontSize: 10,
                                fontWeight: 700,
                                height: 17,
                                minWidth: 17,
                              },
                            }}
                          >
                            <Avatar
                              src={p.image}
                              variant="rounded"
                              sx={{
                                width: 44,
                                height: 44,
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EAE8E3",
                              }}
                            />
                          </Badge>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              color="#141414"
                              noWrap
                            >
                              {p.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ₦{p.price.toLocaleString()} × {p.qty}
                            </Typography>
                          </Box>
                        </Box>
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          color="#141414"
                          sx={{ whiteSpace: "nowrap" }}
                        >
                          ₦{(p.price * p.qty).toLocaleString()}
                        </Typography>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>

              <Stack spacing={1.25} sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    ₦{totalAmount.toLocaleString()}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="text.secondary">
                    Delivery
                  </Typography>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color="#2E7D32"
                  >
                    Free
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
                <Typography variant="subtitle1" fontWeight={800} color="#141414">
                  Total Payable
                </Typography>
                <Typography variant="h5" fontWeight={800} color="#6A1B1A">
                  ₦{totalAmount.toLocaleString()}
                </Typography>
              </Box>

              {paymentOption === "card" ? (
                <Box>
                  <PaystackPayment
                    totalAmount={totalAmount}
                    email={auth.user?.email}
                    onSuccess={onPaystackSuccess}
                  />
                  <Box
                    sx={{
                      mt: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.75,
                      color: "text.secondary",
                    }}
                  >
                    <LockIcon sx={{ fontSize: 14, color: "#2E7D32" }} />
                    <Typography variant="caption">
                      256-bit SSL secured by Paystack
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={onConfirmCOD}
                  disabled={cartItems.length === 0}
                  sx={{
                    bgcolor: "#6A1B1A",
                    fontWeight: 700,
                    py: 1.6,
                    borderRadius: 2.5,
                    "&:hover": { bgcolor: "#4A100F" },
                  }}
                >
                  Place COD Order • ₦{totalAmount.toLocaleString()}
                </Button>
              )}
            </Paper>
          </Box>
        </Container>

        {/* DIALOG: ADD / EDIT ADDRESS */}
        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            component: "form",
            onSubmit: handleSaveAddress,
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
            <Typography variant="h6" fontWeight={800} color="#141414">
              {isEditing ? "Edit Delivery Address" : "Add Delivery Address"}
            </Typography>
            <IconButton size="small" onClick={handleClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ pt: 2.5 }}>
            {modalError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {modalError}
              </Alert>
            )}

            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                label="Recipient / Label (e.g. Home)"
                name="name"
                fullWidth
                size="small"
                required
                value={formData.name}
                onChange={handleChange}
              />
              <TextField
                label="Street Address"
                name="address"
                fullWidth
                multiline
                rows={2}
                size="small"
                required
                value={formData.address}
                onChange={handleChange}
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1.5,
                }}
              >
                <TextField
                  label="City"
                  name="city"
                  fullWidth
                  size="small"
                  required
                  value={formData.city}
                  onChange={handleChange}
                />
                <TextField
                  label="Postal Code"
                  name="postalCode"
                  fullWidth
                  size="small"
                  value={formData.postalCode}
                  onChange={handleChange}
                />
              </Box>
              <TextField
                label="Phone Number"
                name="phoneNumber"
                fullWidth
                size="small"
                required
                value={formData.phoneNumber}
                onChange={handleChange}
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
              onClick={handleClose}
              sx={{ color: "#666", fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "#6A1B1A",
                fontWeight: 700,
                px: 3,
                borderRadius: 2,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              {isEditing ? "Update Address" : "Save Address"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default Checkout;