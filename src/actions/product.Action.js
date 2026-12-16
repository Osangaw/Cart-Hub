import api from "./axios";
import { productConstants } from "./constants";

export const getAllProducts = () => {
  return async (dispatch) => {
    dispatch({ type: productConstants.GET_ALL_PRODUCTS_REQUEST });

    try {
      const res = await api.get(`/product/all`);
      const data = res && res.data ? res.data : res;
      const products = data.products || (Array.isArray(data) ? data : []);

      if (products) {
        dispatch({
          type: productConstants.GET_ALL_PRODUCTS_SUCCESS,
          payload: { products },
        });
      } else {
        throw new Error("Products list not found in response");
      }
    } catch (error) {
      console.log("Product Fetch Error:", error);
      dispatch({
        type: productConstants.GET_ALL_PRODUCTS_FAILURE,
        payload: {
          error:
            error.response && error.response.data
              ? error.response.data.message
              : error.message,
        },
      });
    }
  };
};

// Fetch only the logged-in seller's products
export const getMyProducts = () => {
  return async (dispatch, getState) => {
    dispatch({ type: productConstants.GET_ALL_PRODUCTS_REQUEST });
    try {
      const { token } = getState().auth;
      const res = await api.get(`/product/my-products`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 200) {
        dispatch({
          type: productConstants.GET_ALL_PRODUCTS_SUCCESS,
          payload: { products: res.data.products || [] },
        });
      }
    } catch (error) {
      console.log("Seller Products Fetch Error:", error);
      dispatch({
        type: productConstants.GET_ALL_PRODUCTS_FAILURE,
        payload: {
          error: error.response?.data?.message || error.message,
        },
      });
    }
  };
};

// Fetch a public seller storefront (seller info + their products)
export const getSellerStorefront = (sellerId) => {
  return async () => {
    try {
      const res = await api.get(`/product/store/${sellerId}`);
      return res.data; // { seller, count, products }
    } catch (error) {
      console.log("Storefront Fetch Error:", error);
      throw error.response?.data || { message: "Could not load store" };
    }
  };
};

export const getProductDetails = (productId) => {
  return async (dispatch) => {
    dispatch({ type: productConstants.GET_PRODUCT_DETAILS_REQUEST });
    try {
      const res = await api.get(`/product/getById/${productId}`);

      if (res.status === 200) {
        dispatch({
          type: productConstants.GET_PRODUCT_DETAILS_SUCCESS,
          payload: { product: res.data.product },
        });
      }
    } catch (error) {
      console.log(error);
      dispatch({
        type: productConstants.GET_PRODUCT_DETAILS_FAILURE,
        payload: { error: error.message },
      });
    }
  };
};

export const searchProducts = (key) => {
  return async (dispatch) => {
    dispatch({ type: productConstants.SEARCH_PRODUCT_REQUEST });

    try {
      const res = await api.get(`/product/search/${key}`);

      if (res.status === 200) {
        dispatch({
          type: productConstants.SEARCH_PRODUCT_SUCCESS,
          payload: { products: res.data },
        });
      }
    } catch (error) {
      console.log("Search Error:", error);
      dispatch({
        type: productConstants.SEARCH_PRODUCT_FAILURE,
        payload: {
          error:
            error.response && error.response.data.message
              ? error.response.data.message
              : error.message,
        },
      });
    }
  };
};

export const addProduct = (form) => {
  return async (dispatch, getState) => {
    dispatch({ type: productConstants.ADD_PRODUCT_REQUEST });
    try {
      const { token } = getState().auth;
      const res = await api.post(`/product/add`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 201) {
        dispatch({
          type: productConstants.ADD_PRODUCT_SUCCESS,
          payload: { product: res.data.newProduct },
        });
        dispatch(getAllProducts());
      }
    } catch (error) {
      console.log("Add Product Error:", error);
      dispatch({
        type: productConstants.ADD_PRODUCT_FAILURE,
        payload: {
          error: error.response ? error.response.data.message : error.message,
        },
      });
    }
  };
};

export const updateProduct = (id, form) => {
  return async (dispatch, getState) => {
    dispatch({ type: productConstants.UPDATE_PRODUCT_REQUEST });
    try {
      const { token } = getState().auth;
      const res = await api.patch(`/product/update/${id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 200) {
        dispatch({
          type: productConstants.UPDATE_PRODUCT_SUCCESS,
          payload: { product: res.data.product },
        });
        dispatch(getProductDetails(id));
      }
    } catch (error) {
      console.log("Update Product Error:", error);
      dispatch({
        type: productConstants.UPDATE_PRODUCT_FAILURE,
        payload: {
          error: error.response ? error.response.data.message : error.message,
        },
      });
    }
  };
};

export const deleteProduct = (id) => {
  return async (dispatch, getState) => {
    dispatch({ type: productConstants.DELETE_PRODUCT_REQUEST });
    try {
      const { token } = getState().auth;
      const res = await api.delete(`/product/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200 || res.status === 202) {
        dispatch({
          type: productConstants.DELETE_PRODUCT_SUCCESS,
          payload: { id },
        });
      }
    } catch (error) {
      console.log("Delete Error:", error);
      dispatch({
        type: productConstants.DELETE_PRODUCT_FAILURE,
        payload: {
          error: error.response ? error.response.data.message : error.message,
        },
      });
    }
  };
};