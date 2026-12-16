import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Chip,
  CircularProgress,
  Button,
} from "@mui/material";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Layout from "../../components/layout";
import { getSellerStorefront } from "../../actions/product.Action";

const Storefront = () => {
  const { sellerId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    dispatch(getSellerStorefront(sellerId))
      .then((data) => {
        if (active) {
          setStoreData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Storefront not found");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [sellerId, dispatch]);

  if (loading) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            minHeight: "75vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CircularProgress sx={{ color: "#6A1B1A" }} />
        </Box>
      </Layout>
    );
  }

  if (error || !storeData?.seller) {
    return (
      <Layout>
        <Box sx={{ bgcolor: "#FAF9F6", minHeight: "75vh", py: 8 }}>
          <Container maxWidth="sm" sx={{ textAlign: "center" }}>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              {error || "Store not found"}
            </Typography>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/")}
              sx={{ color: "#6A1B1A", fontWeight: 700, mt: 2 }}
            >
              Back to Marketplace
            </Button>
          </Container>
        </Box>
      </Layout>
    );
  }

  const { seller, products = [] } = storeData;
  const storeName =
    seller.sellerProfile?.storeName || `${seller.name}'s Store`;

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "90vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* VENDOR BANNER */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              bgcolor: "#141414",
              color: "#FFFFFF",
              mb: 4,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  bgcolor: "#6A1B1A",
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                {storeName.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Chip
                  icon={<StorefrontOutlinedIcon sx={{ fontSize: 14 }} />}
                  label="VERIFIED SELLER"
                  size="small"
                  sx={{
                    mb: 0.75,
                    height: 22,
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.12)",
                    color: "#FFFFFF",
                    "& .MuiChip-icon": { color: "#E57373" },
                  }}
                />
                <Typography variant="h4" fontWeight={800}>
                  {storeName}
                </Typography>
                {seller.sellerProfile?.storeDescription && (
                  <Typography
                    variant="body2"
                    sx={{ color: "#C5C2BC", mt: 0.5, maxWidth: 560 }}
                  >
                    {seller.sellerProfile.storeDescription}
                  </Typography>
                )}
              </Box>
            </Box>

            <Chip
              label={`${products.length} ${
                products.length === 1 ? "Product" : "Products"
              }`}
              sx={{
                bgcolor: "#6A1B1A",
                color: "#FFFFFF",
                fontWeight: 700,
                px: 1,
              }}
            />
          </Paper>

          {/* STOREFRONT CATALOG GRID */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 3,
            }}
          >
            {products.map((product) => {
              const thumb =
                (product.images && product.images[0]?.img) || product.image;
              return (
                <Paper
                  key={product._id}
                  elevation={0}
                  onClick={() => navigate(`/product/${product._id}`)}
                  sx={{
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #EAE8E3",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      borderColor: "#6A1B1A",
                      boxShadow: "0 12px 24px rgba(20, 20, 20, 0.06)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      height: 210,
                      bgcolor: "#F7F6F2",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      p: 2,
                    }}
                  >
                    <img
                      src={thumb}
                      alt={product.name}
                      style={{
                        maxWidth: "85%",
                        maxHeight: "85%",
                        objectFit: "contain",
                      }}
                    />
                  </Box>
                  <Box sx={{ p: 2.2 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ textTransform: "uppercase", fontWeight: 700 }}
                    >
                      {product.category}
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      color="#141414"
                      noWrap
                      sx={{ mt: 0.25 }}
                    >
                      {product.name}
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      color="#6A1B1A"
                      sx={{ mt: 0.75 }}
                    >
                      ₦{Number(product.price).toLocaleString()}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        </Container>
      </Box>
    </Layout>
  );
};

export default Storefront;