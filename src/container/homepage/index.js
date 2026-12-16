import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  Chip,
  Skeleton,
  Stack,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getAllProducts, deleteProduct } from "../../actions/product.Action";
import Layout from "../../components/layout";
import ProductCard from "../productcard";
import { productConstants } from "../../actions/constants";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import SearchOffIcon from "@mui/icons-material/SearchOff";

const Homepage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const catalogRef = useRef(null);

  const productState = useSelector((state) => state.product);
  const auth = useSelector((state) => state.auth);

const allProducts = useMemo(
  () => productState?.products || [],
  [productState?.products]
);
const searchResults = useMemo(
  () => productState?.searchResults || [],
  [productState?.searchResults]
);
  const loading = productState?.loading || false;

  const role = auth.user?.role || "user";
  const isAdmin = role === "admin";
  const isSeller = role === "seller";
  const isSearching = searchResults.length > 0;

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStore, setSelectedStore] = useState("All");

  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(getAllProducts());
    }
  }, [dispatch, allProducts.length]);

  // Helper to support both string categories ("electronics") and populated objects
  const getCategoryName = (cat) =>
    typeof cat === "string" ? cat : cat?.name || "";

  // Helper to get vendor store name
  const getStoreName = (seller) =>
    seller?.sellerProfile?.storeName || seller?.name || "";

  // Dynamically extract unique category names from loaded products
  const categories = useMemo(() => {
    const names = allProducts
      .map((p) => getCategoryName(p.category))
      .filter(Boolean);
    return ["All", ...Array.from(new Set(names))];
  }, [allProducts]);

  // Dynamically extract unique vendor stores from loaded products
  const stores = useMemo(() => {
    const storeMap = new Map();
    allProducts.forEach((p) => {
      const id = p.seller?._id || (typeof p.seller === "string" ? p.seller : null);
      const name = getStoreName(p.seller);
      if (id && name && !storeMap.has(String(id))) {
        storeMap.set(String(id), { id: String(id), name });
      }
    });
    return Array.from(storeMap.values());
  }, [allProducts]);

  // Determine active product list (Search overrides category & store filters)
  const productsToDisplay = useMemo(() => {
    if (isSearching) return searchResults;

    return allProducts.filter((item) => {
      const catMatch =
        selectedCategory === "All" ||
        getCategoryName(item.category).toLowerCase() ===
          selectedCategory.toLowerCase();

      const itemSellerId = String(item.seller?._id || item.seller || "");
      const storeMatch =
        selectedStore === "All" || itemSellerId === selectedStore;

      return catMatch && storeMatch;
    });
  }, [isSearching, searchResults, allProducts, selectedCategory, selectedStore]);

  const clearSearch = () => {
    dispatch({
      type: productConstants.SEARCH_PRODUCT_SUCCESS,
      payload: { products: [] },
    });
    setSelectedCategory("All");
    setSelectedStore("All");
    if (allProducts.length === 0) dispatch(getAllProducts());
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      dispatch(deleteProduct(id));
    }
  };

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const hasActiveFilters =
    isSearching || selectedCategory !== "All" || selectedStore !== "All";

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "85vh", pb: 8 }}>
        {/* HERO BANNER (Hidden while actively viewing search results) */}
        {!isSearching && (
          <Box
            sx={{
              bgcolor: "#141414",
              color: "#FFFFFF",
              position: "relative",
              overflow: "hidden",
              borderBottom: "1px solid #262626",
            }}
          >
            {/* Subtle Ambient Radial Glow */}
            <Box
              sx={{
                position: "absolute",
                top: "-30%",
                right: "-10%",
                width: { xs: 300, md: 550 },
                height: { xs: 300, md: 550 },
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(106,27,26,0.55) 0%, rgba(20,20,20,0) 70%)",
                pointerEvents: "none",
              }}
            />

            <Container
              maxWidth="xl"
              sx={{
                py: { xs: 6, md: 9 },
                px: { xs: 2, sm: 3, md: 4 },
                position: "relative",
                zIndex: 1,
              }}
            >
              <Box sx={{ maxWidth: 680 }}>
                <Chip
                  label="INDEPENDENT STORES • CURATED MARKETPLACE"
                  size="small"
                  sx={{
                    bgcolor: "rgba(106, 27, 26, 0.35)",
                    color: "#F5C2C1",
                    border: "1px solid rgba(245, 194, 193, 0.25)",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    fontSize: "0.7rem",
                    mb: 2.5,
                  }}
                />
                <Typography
                  variant="h2"
                  sx={{
                    fontSize: { xs: "2.1rem", sm: "3rem", md: "3.6rem" },
                    fontWeight: 800,
                    lineHeight: 1.1,
                    letterSpacing: "-0.03em",
                    mb: 2,
                  }}
                >
                  Curated Essentials,{" "}
                  <Box component="span" sx={{ color: "#D97775" }}>
                    Built to Last.
                  </Box>
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "#B8B5AE",
                    fontSize: { xs: "0.95rem", md: "1.1rem" },
                    lineHeight: 1.6,
                    mb: 4,
                    maxWidth: 540,
                  }}
                >
                  Shop across verified independent vendors in one seamless bag—with
                  transparent pricing and nationwide delivery.
                </Typography>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    onClick={scrollToCatalog}
                    sx={{
                      bgcolor: "#6A1B1A",
                      color: "#FFFFFF",
                      px: 3.5,
                      py: 1.4,
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      borderRadius: 2,
                      "&:hover": { bgcolor: "#842221" },
                    }}
                  >
                    Shop Marketplace
                  </Button>

                  {!isAdmin && (
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<StorefrontOutlinedIcon />}
                      onClick={() =>
                        navigate(
                          isSeller
                            ? "/seller/dashboard"
                            : auth.authenticate
                            ? "/profile"
                            : "/signUp"
                        )
                      }
                      sx={{
                        borderColor: "rgba(255,255,255,0.28)",
                        color: "#FFFFFF",
                        px: 3,
                        py: 1.4,
                        fontSize: "0.95rem",
                        fontWeight: 700,
                        borderRadius: 2,
                        "&:hover": {
                          borderColor: "#FFFFFF",
                          bgcolor: "rgba(255,255,255,0.06)",
                        },
                      }}
                    >
                      {isSeller ? "Open Seller Studio" : "Open a Store"}
                    </Button>
                  )}
                </Stack>
              </Box>
            </Container>

            {/* TRUST BAR */}
            <Box
              sx={{
                bgcolor: "#1B1B1B",
                borderTop: "1px solid #2A2A2A",
                py: 2,
              }}
            >
              <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <LocalShippingOutlinedIcon
                      sx={{ color: "#D97775", fontSize: 22 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "#E0DDD7", fontWeight: 500 }}
                    >
                      Fast Nationwide Dispatch
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <VerifiedUserOutlinedIcon
                      sx={{ color: "#D97775", fontSize: 22 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "#E0DDD7", fontWeight: 500 }}
                    >
                      100% Secure Paystack Checkout
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SupportAgentOutlinedIcon
                      sx={{ color: "#D97775", fontSize: 22 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "#E0DDD7", fontWeight: 500 }}
                    >
                      Verified Marketplace Vendors
                    </Typography>
                  </Box>
                </Box>
              </Container>
            </Box>
          </Box>
        )}

        {/* MAIN CATALOG SECTION */}
        <Container
          ref={catalogRef}
          maxWidth="xl"
          sx={{ pt: { xs: 4, md: 6 }, px: { xs: 2, sm: 3, md: 4 } }}
        >
          {/* SECTION HEADER & CONTROLS */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              gap: 2,
              mb: 3,
            }}
          >
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#141414",
                  fontSize: { xs: "1.5rem", md: "1.85rem" },
                }}
              >
                {isSearching ? "Search Results" : "Featured Products"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                {loading
                  ? "Fetching latest catalog..."
                  : `Showing ${productsToDisplay.length} ${
                      productsToDisplay.length === 1 ? "item" : "items"
                    }`}
              </Typography>
            </Box>

            {hasActiveFilters && (
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={clearSearch}
                sx={{
                  borderColor: "#141414",
                  color: "#141414",
                  fontWeight: 600,
                  borderRadius: 2,
                  "&:hover": {
                    borderColor: "#6A1B1A",
                    color: "#6A1B1A",
                    bgcolor: "rgba(106,27,26,0.04)",
                  },
                }}
              >
                Reset Filters
              </Button>
            )}
          </Box>

          {/* CATEGORY & VENDOR STORE FILTER PILLS */}
          {!isSearching && (categories.length > 1 || stores.length > 0) && (
            <Stack spacing={1.5} sx={{ mb: 3 }}>
              {/* Category Row */}
              {categories.length > 1 && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    overflowX: "auto",
                    pb: 0.5,
                    "&::-webkit-scrollbar": { display: "none" },
                  }}
                >
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <Chip
                        key={cat}
                        label={cat}
                        onClick={() => setSelectedCategory(cat)}
                        sx={{
                          px: 1,
                          height: 36,
                          textTransform: "capitalize",
                          fontWeight: 600,
                          fontSize: "0.85rem",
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

              {/* Vendor Storefronts Row */}
              {stores.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    overflowX: "auto",
                    pb: 0.5,
                    "&::-webkit-scrollbar": { display: "none" },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: "#666",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      mr: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    Stores:
                  </Typography>
                  <Chip
                    label="All Stores"
                    size="small"
                    onClick={() => setSelectedStore("All")}
                    sx={{
                      fontWeight: 700,
                      borderRadius: 1.5,
                      bgcolor: selectedStore === "All" ? "#141414" : "#EFECE6",
                      color: selectedStore === "All" ? "#FFFFFF" : "#141414",
                    }}
                  />
                  {stores.map((store) => {
                    const active = selectedStore === store.id;
                    return (
                      <Chip
                        key={store.id}
                        icon={<StorefrontOutlinedIcon sx={{ fontSize: 15 }} />}
                        label={store.name}
                        size="small"
                        onClick={() => setSelectedStore(store.id)}
                        sx={{
                          fontWeight: 700,
                          borderRadius: 1.5,
                          bgcolor: active ? "#141414" : "#FFFFFF",
                          color: active ? "#FFFFFF" : "#141414",
                          border: active
                            ? "1px solid #141414"
                            : "1px solid #E0DDD7",
                          "& .MuiChip-icon": {
                            color: active ? "#FFFFFF" : "#6A1B1A",
                          },
                        }}
                      />
                    );
                  })}
                </Box>
              )}
            </Stack>
          )}

          {/* LOADING SKELETON GRID */}
          {loading && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(3, 1fr)",
                  md: "repeat(5, 1fr)",
                },
                gap: { xs: 1.5, sm: 2.5, md: 3 },
              }}
            >
              {Array.from(new Array(10)).map((_, idx) => (
                <Box
                  key={idx}
                  sx={{
                    bgcolor: "#FFFFFF",
                    borderRadius: 3,
                    p: 2,
                    border: "1px solid #EAE8E3",
                  }}
                >
                  <Skeleton
                    variant="rectangular"
                    sx={{ width: "100%", height: 170, borderRadius: 2, mb: 1.5 }}
                  />
                  <Skeleton width="40%" height={16} sx={{ mb: 0.5 }} />
                  <Skeleton width="85%" height={22} sx={{ mb: 1 }} />
                  <Skeleton width="50%" height={24} />
                </Box>
              ))}
            </Box>
          )}

          {/* PRODUCT GRID */}
          {!loading && productsToDisplay && productsToDisplay.length > 0 ? (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "repeat(2, 1fr)",
                  sm: "repeat(3, 1fr)",
                  md: "repeat(5, 1fr)",
                },
                gap: { xs: 1.5, sm: 2.5, md: 3 },
              }}
            >
              {productsToDisplay.map((productItem) => {
                const sellerId = String(
                  productItem.seller?._id || productItem.seller || ""
                );
                const isOwner =
                  Boolean(auth.user?._id) &&
                  Boolean(sellerId) &&
                  sellerId === String(auth.user._id);

                return (
                  <ProductCard
                    key={productItem._id}
                    productItem={productItem}
                    isAdmin={isAdmin || isOwner}
                    onDelete={handleDelete}
                  />
                );
              })}
            </Box>
          ) : (
            !loading && (
              <Box
                sx={{
                  textAlign: "center",
                  py: 10,
                  px: 3,
                  bgcolor: "#FFFFFF",
                  borderRadius: 3,
                  border: "1px solid #EAE8E3",
                  mt: 2,
                }}
              >
                <SearchOffIcon
                  sx={{ fontSize: 48, color: "#BDBAB2", mb: 1.5 }}
                />
                <Typography variant="h6" fontWeight={700} color="#141414">
                  No products found
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ maxWidth: 380, mx: "auto", mt: 0.5, mb: 3 }}
                >
                  We couldn't find any items matching your current filter or
                  search query.
                </Typography>
                {hasActiveFilters && (
                  <Button
                    variant="contained"
                    onClick={clearSearch}
                    sx={{ bgcolor: "#6A1B1A", fontWeight: 700 }}
                  >
                    Reset Filters
                  </Button>
                )}
              </Box>
            )
          )}
        </Container>
      </Box>
    </Layout>
  );
};

export default Homepage;