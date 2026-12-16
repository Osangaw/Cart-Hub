import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Grid,
  MenuItem,
  CircularProgress,
  IconButton,
  Chip,
  InputAdornment,
  Stack,
  Alert,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import Layout from "../../components/layout";
import { updateProduct, getProductDetails } from "../../actions/product.Action";

const categories = [
  "electronics",
  "fashion",
  "home",
  "beauty",
  "sports",
  "toys",
  "books",
  "automotive",
  "grocery",
  "other",
];

const EditProduct = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const product = useSelector((state) => state.product.productDetails);
  const loading = useSelector((state) => state.product.loading);

  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("other");
  const [quantity, setQuantity] = useState("");

  // Image State
  const [currentImages, setCurrentImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState("");

  // 1. Fetch Data on Mount
  useEffect(() => {
    if (id) {
      dispatch(getProductDetails(id));
    }
  }, [id, dispatch]);

  // 2. Pre-fill Form when Product Data arrives
  useEffect(() => {
    if (product && product._id === id) {
      setName(product.name || "");
      setPrice(product.price ?? "");
      setDescription(product.description || "");

      const resolvedCategory =
        typeof product.category === "object"
          ? product.category?.name?.toLowerCase()
          : product.category?.toLowerCase();
      setCategory(
        categories.includes(resolvedCategory) ? resolvedCategory : "other"
      );

      setQuantity(product.quantity ?? "");

      if (product.images && product.images.length > 0) {
        setCurrentImages(product.images);
      } else if (product.image) {
        setCurrentImages([{ img: product.image }]);
      } else {
        setCurrentImages([]);
      }
    }
  }, [product, id]);

  // 3. Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPreviews]);

  // Append valid image files
  const appendFiles = (fileList) => {
    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (!validFiles.length) return;

    setNewImages((prev) => [...prev, ...validFiles]);
    const newPreviewUrls = validFiles.map((file) => URL.createObjectURL(file));
    setNewPreviews((prev) => [...prev, ...newPreviewUrls]);
  };

  // Handle New Image Selection
  const handleImageChange = (e) => {
    appendFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length > 0) {
      appendFiles(e.dataTransfer.files);
    }
  };

  // Remove a NEW image (before upload)
  const removeNewImage = (index) => {
    URL.revokeObjectURL(newPreviews[index]);
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || price === "" || quantity === "" || !description.trim()) {
      setFormError("Please fill in all required product fields.");
      return;
    }

    if (Number(price) <= 0 || Number(quantity) < 0) {
      setFormError("Please enter a valid price and non-negative stock quantity.");
      return;
    }

    const form = new FormData();
    form.append("name", name.trim());
    form.append("price", price);
    form.append("description", description.trim());
    form.append("category", category);
    form.append("quantity", quantity);

    for (let pic of newImages) {
      form.append("productPicture", pic);
    }

    dispatch(updateProduct(id, form)).then(() => {
      navigate(`/product/${id}`);
    });
  };

  if (!product || product._id !== id) {
    return (
      <Layout>
        <Box
          sx={{
            bgcolor: "#FAF9F6",
            minHeight: "75vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress sx={{ color: "#6A1B1A" }} />
          <Typography variant="body2" color="text.secondary">
            Loading product details...
          </Typography>
        </Box>
      </Layout>
    );
  }

  const isOutOfStock = Number(quantity) <= 0;

  return (
    <Layout>
      <Box sx={{ minHeight: "90vh", bgcolor: "#FAF9F6", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* TOP HEADER BAR */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 2,
              mb: 4,
            }}
          >
            <Box>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(`/product/${id}`)}
                sx={{
                  color: "#666",
                  px: 0,
                  mb: 0.5,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "transparent", color: "#141414" },
                }}
              >
                Back to Product
              </Button>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: "#141414",
                    fontSize: { xs: "1.5rem", md: "1.9rem" },
                  }}
                >
                  Edit Product
                </Typography>
                <Chip
                  label={`#${id.slice(-6).toUpperCase()}`}
                  size="small"
                  sx={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    bgcolor: "#EFECE6",
                    color: "#141414",
                  }}
                />
              </Box>
            </Box>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                onClick={() => navigate(`/product/${id}`)}
                sx={{
                  borderColor: "#D0CCC3",
                  color: "#141414",
                  fontWeight: 600,
                  borderRadius: 2,
                  "&:hover": { borderColor: "#141414", bgcolor: "#F4F2ED" },
                }}
              >
                Discard
              </Button>
              <Button
                type="submit"
                form="edit-product-form"
                variant="contained"
                disabled={loading}
                sx={{
                  bgcolor: "#6A1B1A",
                  fontWeight: 700,
                  px: 3,
                  borderRadius: 2,
                  "&:hover": { bgcolor: "#4A100F" },
                }}
              >
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </Stack>
          </Box>

          {formError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
              {formError}
            </Alert>
          )}

          {/* MAIN FORM */}
          <form id="edit-product-form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={3}>
              {/* LEFT COLUMN: GENERAL INFO & MEDIA */}
              <Grid item xs={12} md={8}>
                <Stack spacing={3}>
                  {/* CARD 1: BASIC DETAILS */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, md: 3.5 },
                      borderRadius: 3,
                      border: "1px solid #EAE8E3",
                      bgcolor: "#FFFFFF",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2.5,
                      }}
                    >
                      <Inventory2OutlinedIcon
                        sx={{ color: "#6A1B1A", fontSize: 20 }}
                      />
                      <Typography variant="h6" fontWeight={700} color="#141414">
                        General Information
                      </Typography>
                    </Box>

                    <Stack spacing={2.5}>
                      <TextField
                        label="Product Name"
                        placeholder="e.g. Classic Leather Tote Bag"
                        fullWidth
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />

                      <TextField
                        label="Description"
                        placeholder="Highlight materials, sizing, key features, and care instructions..."
                        multiline
                        rows={5}
                        fullWidth
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Stack>
                  </Paper>

                  {/* CARD 2: PRODUCT MEDIA */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, md: 3.5 },
                      borderRadius: 3,
                      border: "1px solid #EAE8E3",
                      bgcolor: "#FFFFFF",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2.5,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CollectionsOutlinedIcon
                          sx={{ color: "#6A1B1A", fontSize: 20 }}
                        />
                        <Typography variant="h6" fontWeight={700} color="#141414">
                          Product Media
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {currentImages.length} saved • {newImages.length} new
                      </Typography>
                    </Box>

                    {/* EXISTING IMAGES */}
                    {currentImages.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            color: "#666",
                            display: "block",
                            mb: 1.5,
                          }}
                        >
                          Current Gallery
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1.5,
                          }}
                        >
                          {currentImages.map((imgObj, index) => (
                            <Box
                              key={index}
                              sx={{
                                position: "relative",
                                width: 96,
                                height: 96,
                                borderRadius: 2.5,
                                border: "1px solid #EAE8E3",
                                bgcolor: "#F7F6F2",
                                overflow: "hidden",
                                p: 0.75,
                              }}
                            >
                              <img
                                src={imgObj.img || imgObj}
                                alt={`Saved ${index + 1}`}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "contain",
                                }}
                              />
                              <Box
                                sx={{
                                  position: "absolute",
                                  bottom: 4,
                                  left: 4,
                                  bgcolor: "rgba(20,20,20,0.75)",
                                  color: "#FFF",
                                  fontSize: "0.6rem",
                                  fontWeight: 700,
                                  px: 0.7,
                                  py: 0.15,
                                  borderRadius: 1,
                                }}
                              >
                                Saved
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    )}

                    {/* UPLOAD DROPZONE */}
                    <Box
                      component="label"
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        textAlign: "center",
                        p: 3,
                        borderRadius: 2.5,
                        border: isDragging
                          ? "2px dashed #6A1B1A"
                          : "1.5px dashed #CFCBC2",
                        bgcolor: isDragging
                          ? "rgba(106, 27, 26, 0.04)"
                          : "#FAF9F6",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: "#6A1B1A",
                          bgcolor: "rgba(106, 27, 26, 0.03)",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: "50%",
                          bgcolor: "#FFFFFF",
                          border: "1px solid #EAE8E3",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mb: 1.5,
                          color: "#6A1B1A",
                        }}
                      >
                        <CloudUploadOutlinedIcon />
                      </Box>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        color="#141414"
                      >
                        Click to upload or drag &amp; drop new images
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mt: 0.3 }}
                      >
                        PNG, JPG, or WEBP • Multiple files supported
                      </Typography>
                      <input
                        type="file"
                        hidden
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </Box>

                    {/* NEW IMAGE PREVIEWS */}
                    {newPreviews.length > 0 && (
                      <Box sx={{ mt: 3 }}>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            color: "#6A1B1A",
                            display: "block",
                            mb: 1.5,
                          }}
                        >
                          Ready to Upload ({newPreviews.length})
                        </Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
                          {newPreviews.map((img, index) => (
                            <Box
                              key={index}
                              sx={{
                                position: "relative",
                                width: 96,
                                height: 96,
                                borderRadius: 2.5,
                                border: "1.5px solid #6A1B1A",
                                bgcolor: "#F7F6F2",
                                overflow: "hidden",
                                p: 0.75,
                              }}
                            >
                              <img
                                src={img}
                                alt={`New preview ${index + 1}`}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "contain",
                                }}
                              />
                              <IconButton
                                size="small"
                                onClick={() => removeNewImage(index)}
                                sx={{
                                  position: "absolute",
                                  top: 4,
                                  right: 4,
                                  width: 22,
                                  height: 22,
                                  bgcolor: "#141414",
                                  color: "#FFFFFF",
                                  "&:hover": { bgcolor: "#D32F2F" },
                                }}
                              >
                                <CloseIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Paper>
                </Stack>
              </Grid>

              {/* RIGHT COLUMN: PRICING, INVENTORY & CATEGORY */}
              <Grid item xs={12} md={4}>
                <Stack spacing={3}>
                  {/* PRICING & STOCK CARD */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, md: 3 },
                      borderRadius: 3,
                      border: "1px solid #EAE8E3",
                      bgcolor: "#FFFFFF",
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
                      <Typography variant="h6" fontWeight={700} color="#141414">
                        Pricing &amp; Inventory
                      </Typography>
                      <Chip
                        label={isOutOfStock ? "Sold Out" : "In Stock"}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          bgcolor: isOutOfStock ? "#FDECEC" : "#EDF7ED",
                          color: isOutOfStock ? "#B42318" : "#1E4620",
                        }}
                      />
                    </Box>

                    <Stack spacing={2.5}>
                      <TextField
                        label="Price"
                        type="number"
                        fullWidth
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Typography fontWeight={700} color="#141414">
                                ₦
                              </Typography>
                            </InputAdornment>
                          ),
                        }}
                      />

                      <TextField
                        label="Stock Quantity"
                        type="number"
                        fullWidth
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        helperText={
                          isOutOfStock
                            ? "Product will display as Sold Out"
                            : `${quantity} units available`
                        }
                      />
                    </Stack>
                  </Paper>

                  {/* ORGANIZATION CARD */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, md: 3 },
                      borderRadius: 3,
                      border: "1px solid #EAE8E3",
                      bgcolor: "#FFFFFF",
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      color="#141414"
                      sx={{ mb: 2.5 }}
                    >
                      Organization
                    </Typography>

                    <TextField
                      select
                      label="Category"
                      fullWidth
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {categories.map((option) => (
                        <MenuItem key={option} value={option}>
                          {option.charAt(0).toUpperCase() + option.slice(1)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Paper>

                  {/* MOBILE / BOTTOM SUBMIT */}
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={loading}
                    sx={{
                      bgcolor: "#6A1B1A",
                      py: 1.6,
                      fontWeight: 700,
                      borderRadius: 2.5,
                      "&:hover": { bgcolor: "#4A100F" },
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={24} sx={{ color: "#FFFFFF" }} />
                    ) : (
                      "Update Product"
                    )}
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </form>
        </Container>
      </Box>
    </Layout>
  );
};

export default EditProduct;