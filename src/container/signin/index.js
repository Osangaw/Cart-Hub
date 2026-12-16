import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Alert,
  Link as MuiLink,
  CircularProgress,
  InputAdornment,
  IconButton,
  Stack,
  Divider,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  MailOutline,
  LockOutlined,
  ArrowBack,
  CheckCircleOutline,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { login } from "../../actions/auth.Action";

const Signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const auth = useSelector((state) => state.auth);

  useEffect(() => {
    if (auth.authenticate) {
      const destination = location.state?.from || "/";
      navigate(destination, { state: { ...location.state, welcome: true } });
    }
  }, [auth.authenticate, navigate, location.state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    dispatch(login({ email: email.trim(), password }));
  };

  const handleInput = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError("");
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
        bgcolor: "#FAF9F6",
      }}
    >
      {/* LEFT PANEL: BRAND STORY & VALUE PROPS (Desktop) */}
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
            top: "-20%",
            right: "-15%",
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
            WELCOME BACK TO CARTHUB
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
            Pick up right where you left off.
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "#B8B5AE", lineHeight: 1.7, mb: 4 }}
          >
            Sign in to access your saved shopping bag, manage delivery
            addresses, and follow active deliveries in real time.
          </Typography>

          <Stack spacing={2}>
            {[
              "Synced shopping bag across sessions",
              "Live order status & instant digital receipts",
              "Fast checkout with Paystack or Cash on Delivery",
            ].map((perk) => (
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

      {/* RIGHT PANEL: SIGN IN FORM */}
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
            maxWidth: 450,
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
            maxWidth: 450,
            borderRadius: 3.5,
            bgcolor: "#FFFFFF",
            border: "1px solid #EAE8E3",
          }}
        >
          <Box sx={{ mb: 3.5 }}>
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
              Sign In
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {location.state?.from === "/checkout"
                ? "Sign in to complete your checkout."
                : "Enter your credentials to access your CartHub account."}
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {(error || auth.error) && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {error || auth.error}
              </Alert>
            )}

            <Stack spacing={2.2}>
              <TextField
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                fullWidth
                required
                value={email}
                onChange={handleInput(setEmail)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline sx={{ color: "#888", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />

              <Box>
                <TextField
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  fullWidth
                  required
                  value={password}
                  onChange={handleInput(setPassword)}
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

                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}
                >
                  <MuiLink
                    component={Link}
                    to="/reset-password"
                    underline="hover"
                    variant="body2"
                    sx={{
                      color: "#6A1B1A",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                    }}
                  >
                    Forgot Password?
                  </MuiLink>
                </Box>
              </Box>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={auth.authenticating}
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
              {auth.authenticating ? (
                <CircularProgress size={22} sx={{ color: "#FFFFFF" }} />
              ) : (
                "Sign In"
              )}
            </Button>

            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Don't have an account?{" "}
                <MuiLink
                  component={Link}
                  to="/signup"
                  underline="hover"
                  sx={{
                    color: "#6A1B1A",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Create Account
                </MuiLink>
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Footer Links */}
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

export default Signin;