import React, { useState, useEffect } from "react";
import {
  Typography,
  TextField,
  Box,
  Button,
  Paper,
  CircularProgress,
  Alert,
  Link as MuiLink,
  InputAdornment,
  IconButton,
  Stack,
  Divider,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  MailOutline,
  PhoneOutlined,
  LockOutlined,
  ArrowBack,
  CheckCircleOutline,
  ShoppingBagOutlined,
  StorefrontOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { signup } from "../../actions/auth.Action";

const SignUp = () => {
  const [accountType, setAccountType] = useState("user"); // "user" | "seller"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth);

  const isSeller = accountType === "seller";

  const isSuccess =
    !auth.loading &&
    isSubmitting &&
    auth.message?.toLowerCase().includes("success");

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        navigate("/signIn", { replace: true });
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]);

  useEffect(() => {
    if (auth.error) {
      setIsSubmitting(false);
    }
  }, [auth.error]);

  const userSignup = (e) => {
    e.preventDefault();
    setLocalError("");

    if (!name.trim() || !email.trim() || !phoneNumber.trim() || !password) {
      setLocalError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters long.");
      return;
    }

    if (isSeller && !storeName.trim()) {
      setLocalError("Please enter a name for your seller storefront.");
      return;
    }

    const user = {
      name: name.trim(),
      email: email.trim(),
      phoneNumber: phoneNumber.trim(),
      password,
      role: accountType,
      ...(isSeller && {
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
      }),
    };

    setIsSubmitting(true);
    dispatch(signup(user));
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const buyerPerks = [
    "Real-time order tracking & instant receipts",
    "Saved shipping addresses for 1-click checkout",
    "Secure Paystack card & bank payments",
  ];

  const sellerPerks = [
    "Dedicated public storefront URL & brand profile",
    "Full inventory control with multi-image uploads",
    "Per-vendor order fulfillment & revenue tracking",
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
        bgcolor: "#FAF9F6",
      }}
    >
      {/* LEFT PANEL: BRAND STORY & ROLE-SPECIFIC VALUE PROPS (Desktop) */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          bgcolor: "#141414",
          color: "#FFFFFF",
          p: 6,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Ambient Burgundy Glow */}
        <Box
          sx={{
            position: "absolute",
            bottom: "-20%",
            left: "-15%",
            width: 480,
            height: 480,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(106,27,26,0.55) 0%, rgba(20,20,20,0) 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Brand Logo */}
        <Box
          onClick={() => navigate("/")}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 1.2,
            cursor: "pointer",
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 1.5,
              bgcolor: "#6A1B1A",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "1.1rem",
            }}
          >
            C
          </Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 800, letterSpacing: "-0.03em", color: "#FFFFFF" }}
          >
            CartHub
          </Typography>
        </Box>

        {/* Center Editorial Copy */}
        <Box sx={{ position: "relative", zIndex: 1, maxWidth: 420 }}>
          <Typography
            variant="overline"
            sx={{
              color: "#D97775",
              fontWeight: 700,
              letterSpacing: "0.1em",
              display: "block",
              mb: 1.5,
            }}
          >
            {isSeller ? "CARTHUB SELLER STUDIO" : "JOIN CARTHUB"}
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              mb: 2.5,
            }}
          >
            {isSeller
              ? "Launch your storefront and reach buyers nationwide."
              : "Seamless shopping, built around you."}
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "#B8B5AE", lineHeight: 1.7, mb: 4 }}
          >
            {isSeller
              ? "List products in minutes, manage your own inventory, and fulfill customer orders from one streamlined dashboard."
              : "Create an account to save delivery addresses, track orders in real time, and check out in seconds with Paystack or Cash on Delivery."}
          </Typography>

          <Stack spacing={2}>
            {(isSeller ? sellerPerks : buyerPerks).map((perk) => (
              <Box
                key={perk}
                sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
              >
                <CheckCircleOutline sx={{ color: "#D97775", fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: "#E0DDD7" }}>
                  {perk}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        {/* Bottom Copyright */}
        <Typography
          variant="caption"
          sx={{ color: "#777", position: "relative", zIndex: 1 }}
        >
          © {new Date().getFullYear()} CartHub. All rights reserved.
        </Typography>
      </Box>

      {/* RIGHT PANEL: REGISTRATION FORM */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          p: { xs: 2.5, sm: 4, md: 6 },
        }}
      >
        {/* Top Bar (Mobile Logo + Back to Store) */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 480,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box
            onClick={() => navigate("/")}
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              gap: 1,
              cursor: "pointer",
            }}
          >
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: 1.5,
                bgcolor: "#6A1B1A",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
              }}
            >
              C
            </Box>
            <Typography fontWeight={800} color="#141414">
              CartHub
            </Typography>
          </Box>

          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/")}
            sx={{
              ml: "auto",
              color: "#666",
              fontWeight: 600,
              fontSize: "0.85rem",
              "&:hover": { color: "#141414", bgcolor: "#EFECE6" },
            }}
          >
            Back to Store
          </Button>
        </Box>

        {/* Form Card */}
        <Paper
          elevation={0}
          sx={{
            my: 4,
            p: { xs: 3, sm: 4.5 },
            width: "100%",
            maxWidth: 480,
            borderRadius: 3.5,
            bgcolor: "#FFFFFF",
            border: "1px solid #EAE8E3",
          }}
        >
          <Box sx={{ mb: 3 }}>
            <Typography
              component="h1"
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#141414",
                fontSize: { xs: "1.6rem", sm: "1.85rem" },
                mb: 0.75,
              }}
            >
              {isSeller ? "Create Seller Account" : "Create Account"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Choose how you want to use CartHub below.
            </Typography>
          </Box>

          {/* ACCOUNT ROLE SELECTOR */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              mb: 3,
            }}
          >
            {[
              {
                role: "user",
                title: "Shopper",
                subtitle: "Browse & buy items",
                icon: <ShoppingBagOutlined fontSize="small" />,
              },
              {
                role: "seller",
                title: "Seller",
                subtitle: "Open a storefront",
                icon: <StorefrontOutlined fontSize="small" />,
              },
            ].map((option) => {
              const selected = accountType === option.role;
              return (
                <Box
                  key={option.role}
                  onClick={() => {
                    setAccountType(option.role);
                    setLocalError("");
                  }}
                  sx={{
                    p: 1.75,
                    borderRadius: 2.5,
                    cursor: "pointer",
                    border: selected
                      ? "2px solid #6A1B1A"
                      : "1px solid #EAE8E3",
                    bgcolor: selected ? "rgba(106, 27, 26, 0.04)" : "#FAF9F6",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: selected ? "#6A1B1A" : "#C5C1B8",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: selected ? "#6A1B1A" : "#141414",
                      mb: 0.3,
                    }}
                  >
                    {option.icon}
                    <Typography variant="subtitle2" fontWeight={800}>
                      {option.title}
                    </Typography>
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    display="block"
                  >
                    {option.subtitle}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          <Box component="form" onSubmit={userSignup} noValidate>
            {(localError || (auth.error && isSubmitting)) && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {localError || auth.error}
              </Alert>
            )}

            {isSuccess && (
              <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
                {isSeller
                  ? "Seller store created! Redirecting to Sign In..."
                  : "Account created! Redirecting to Sign In..."}
              </Alert>
            )}

            <Stack spacing={2.2}>
              <TextField
                name="name"
                required
                fullWidth
                label="Full Name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutline sx={{ color: "#888", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                required
                fullWidth
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline sx={{ color: "#888", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                required
                fullWidth
                label="Phone Number"
                type="tel"
                placeholder="0801 234 5678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneOutlined sx={{ color: "#888", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* SELLER STOREFRONT DETAILS */}
              {isSeller && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: "#FAF9F6",
                    border: "1px solid #EAE8E3",
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      fontWeight: 800,
                      color: "#6A1B1A",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      mb: 1.5,
                    }}
                  >
                    Storefront Details
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      label="Store Name"
                      placeholder="e.g. Atelier Lagos"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      sx={{ bgcolor: "#FFFFFF" }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <StorefrontOutlined
                              sx={{ color: "#6A1B1A", fontSize: 19 }}
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      rows={2}
                      label="Store Description (Optional)"
                      placeholder="What do you sell?"
                      value={storeDescription}
                      onChange={(e) => setStoreDescription(e.target.value)}
                      sx={{ bgcolor: "#FFFFFF" }}
                    />
                  </Stack>
                </Box>
              )}

              <TextField
                required
                fullWidth
                label="Password"
                type={showPassword ? "text" : "password"}
                helperText="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: "#888", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOff fontSize="small" />
                        ) : (
                          <Visibility fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={auth.loading || isSuccess}
              sx={{
                mt: 3.5,
                mb: 2.5,
                bgcolor: "#6A1B1A",
                py: 1.5,
                fontWeight: 700,
                fontSize: "0.95rem",
                borderRadius: 2.5,
                "&:hover": { bgcolor: "#4A100F" },
              }}
            >
              {auth.loading ? (
                <CircularProgress size={22} sx={{ color: "#FFFFFF" }} />
              ) : isSeller ? (
                "Launch Seller Account"
              ) : (
                "Create Account"
              )}
            </Button>

            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{" "}
                <MuiLink
                  component={Link}
                  to="/signIn"
                  underline="hover"
                  sx={{
                    color: "#6A1B1A",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Sign In
                </MuiLink>
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Footer Legal Links */}
        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Conditions of Use
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Privacy Notice
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Help
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default SignUp;