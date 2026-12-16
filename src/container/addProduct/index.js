import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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
  InputAdornment,
  Chip,
  Alert,
  Stack,
  Divider,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import Layout from "../../components/layout";
import { addProduct } from "../../actions/product.Action";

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

const AddProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.product.loading);

  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("other");
  const [quantity, setQuantity] = useState("");

  // Images State
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState("");

  const appendFiles = (fileList) => {
    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (validFiles.length === 0) return;

    setImages((prev) => [...prev, ...validFiles]);
    const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
    setPreviewImages((prev) => [...prev, ...newPreviews]);
  };

  const handleImageChange = (e) => {
    appendFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previewImages[index]);
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !price || !quantity || !description.trim()) {
      setFormError("Please complete all required product fields.");
      return;
    }

    if (Number(price) <= 0 || Number(quantity) < 0) {
      setFormError("Please enter a valid price and stock quantity.");
      return;
    }

    const form = new FormData();
    form.append("name", name.trim());
    form.append("price", price);
    form.append("description", description.trim());
    form.append("category", category);
    form.append("quantity", quantity);

    for (let pic of images) {
      form.append("images", pic);
    }

    dispatch(addProduct(form)).then(() => {
      navigate("/");
    });
  };

  return (
    <Layout>
      <Box sx={{ bgcolor: "#FAF9F6", minHeight: "88vh", py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          {/* TOP HEADER */}
          <Box
            sx={{
              mb: 4,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 2,
            }}
          >
            <Box>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate("/admin/dashboard")}
                sx={{
                  color: "#666",
                  px: 0,
                  mb: 0.5,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "transparent", color: "#141414" },
                }}
              >
                Back to Dashboard
              </Button>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#141414",
                  fontSize: { xs: "1.6rem", md: "2rem" },
                }}
              >
                Add New Product
              </Typography>
            </Box>

            <Typography variant="caption" color="text.secondary">
              Catalog Studio • New Storefront Listing
            </Typography>
          </Box>

          {formError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
              {formError}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={4}>
              {/* LEFT COLUMN: PRODUCT DETAILS & MEDIA */}
              <Grid item xs={12} md={8}>
                <Stack spacing={3}>
                  {/* Section 1: Core Details */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, sm: 4 },
                      borderRadius: 3.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EAE8E3",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      color="#141414"
                      sx={{ mb: 0.5 }}
                    >
                      Product Information
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mb: 3 }}
                    >
                      Enter the title, category, and description displayed to shoppers
                    </Typography>

                    <Grid container spacing={2.5}>
                      <Grid item xs={12}>
                        <TextField
                          label="Product Name"
                          placeholder="e.g. Wireless Noise-Cancelling Headphones"
                          fullWidth
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </Grid>

                      <Grid item xs={12} sm={4}>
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
                      </Grid>

                      <Grid item xs={12} sm={4}>
                        <TextField
                          label="Price"
                          type="number"
                          placeholder="0"
                          fullWidth
                          required
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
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
                      </Grid>

                      <Grid item xs={12} sm={4}>
                        <TextField
                          label="Stock Quantity"
                          type="number"
                          placeholder="0"
                          fullWidth
                          required
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Inventory2OutlinedIcon
                                  sx={{ fontSize: 18, color: "#888" }}
                                />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          label="Product Description"
                          placeholder="Highlight key specifications, materials, sizing, or what's included in the box..."
                          multiline
                          rows={4}
                          fullWidth
                          required
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </Grid>
                    </Grid>
                  </Paper>

                  {/* Section 2: Media Upload */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, sm: 4 },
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
                      <Box>
                        <Typography
                          variant="subtitle1"
                          fontWeight={800}
                          color="#141414"
                        >
                          Product Gallery
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          First image appears as the main storefront thumbnail
                        </Typography>
                      </Box>
                      <Chip
                        label={`${images.length} ${
                          images.length === 1 ? "image" : "images"
                        }`}
                        size="small"
                        sx={{
                          bgcolor: "#EFECE6",
                          color: "#141414",
                          fontWeight: 700,
                        }}
                      />
                    </Box>

                    {/* Drag & Drop Dropzone */}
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
                        p: 4,
                        borderRadius: 3,
                        border: isDragging
                          ? "2px dashed #6A1B1A"
                          : "1.5px dashed #D0CCC3",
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
                      <input
                        type="file"
                        hidden
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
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
                        variant="body2"
                        fontWeight={700}
                        color="#141414"
                      >
                        Click to upload or drag and drop images here
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mt: 0.4 }}
                      >
                        PNG, JPG, or WEBP • Multiple files supported
                      </Typography>
                    </Box>

                    {/* Thumbnail Previews */}
                    {previewImages.length > 0 && (
                      <Box
                        sx={{
                          display: "flex",
                          gap: 2,
                          flexWrap: "wrap",
                          mt: 3,
                        }}
                      >
                        {previewImages.map((img, index) => (
                          <Box
                            key={index}
                            sx={{
                              position: "relative",
                              width: 108,
                              height: 108,
                              borderRadius: 2.5,
                              bgcolor: "#F7F6F2",
                              border:
                                index === 0
                                  ? "2px solid #6A1B1A"
                                  : "1px solid #EAE8E3",
                              overflow: "hidden",
                            }}
                          >
                            <img
                              src={img}
                              alt={`preview-${index}`}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />

                            {index === 0 && (
                              <Box
                                sx={{
                                  position: "absolute",
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  bgcolor: "#6A1B1A",
                                  color: "#FFFFFF",
                                  fontSize: "0.65rem",
                                  fontWeight: 700,
                                  textAlign: "center",
                                  py: 0.25,
                                  letterSpacing: "0.05em",
                                }}
                              >
                                COVER
                              </Box>
                            )}

                            <IconButton
                              size="small"
                              onClick={() => removeImage(index)}
                              sx={{
                                position: "absolute",
                                top: 4,
                                right: 4,
                                p: 0.4,
                                bgcolor: "rgba(255,255,255,0.92)",
                                color: "#D32F2F",
                                border: "1px solid #EAE8E3",
                                "&:hover": { bgcolor: "#FFFFFF" },
                              }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Paper>
                </Stack>
              </Grid>

              {/* RIGHT COLUMN: LIVE STOREFRONT PREVIEW & PUBLISH */}
              <Grid item xs={12} md={4}>
                <Box sx={{ position: "sticky", top: 96 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 3.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EAE8E3",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        color: "#666",
                        display: "block",
                        mb: 2,
                      }}
                    >
                      LIVE CARD PREVIEW
                    </Typography>

                    {/* Mini Product Card Mock */}
                    <Box
                      sx={{
                        borderRadius: 3,
                        border: "1px solid #EAE8E3",
                        overflow: "hidden",
                        bgcolor: "#FFFFFF",
                        mb: 3,
                      }}
                    >
                      <Box
                        sx={{
                          height: 200,
                          bgcolor: "#F7F6F2",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          p: 2,
                          position: "relative",
                        }}
                      >
                        <Chip
                          label={category.toUpperCase()}
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            height: 22,
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EAE8E3",
                          }}
                        />
                        {previewImages[0] ? (
                          <img
                            src={previewImages[0]}
                            alt="Cover preview"
                            style={{
                              maxWidth: "85%",
                              maxHeight: "85%",
                              objectFit: "contain",
                            }}
                          />
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              color: "#B8B5AE",
                            }}
                          >
                            <ImageOutlinedIcon sx={{ fontSize: 40, mb: 0.5 }} />
                            <Typography variant="caption" display="block">
                              No cover image yet
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      <Box sx={{ p: 2 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          color="#141414"
                          noWrap
                        >
                          {name.trim() || "Product Title"}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mt: 1,
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            fontWeight={800}
                            color="#6A1B1A"
                          >
                            ₦{Number(price || 0).toLocaleString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {quantity ? `${quantity} in stock` : "Stock: —"}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Divider sx={{ my: 2.5 }} />

                    <Stack spacing={1.5}>
                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        size="large"
                        disabled={loading}
                        sx={{
                          bgcolor: "#6A1B1A",
                          py: 1.5,
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          borderRadius: 2.5,
                          "&:hover": { bgcolor: "#4A100F" },
                        }}
                      >
                        {loading ? (
                          <CircularProgress size={22} sx={{ color: "#FFFFFF" }} />
                        ) : (
                          "Publish Product"
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="outlined"
                        fullWidth
                        onClick={() => navigate("/admin/dashboard")}
                        sx={{
                          borderColor: "#D0CCC3",
                          color: "#141414",
                          fontWeight: 600,
                          borderRadius: 2.5,
                          "&:hover": {
                            borderColor: "#141414",
                            bgcolor: "#FAF9F6",
                          },
                        }}
                      >
                        Discard
                      </Button>
                    </Stack>
                  </Paper>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>
    </Layout>
  );
};

export default AddProduct;