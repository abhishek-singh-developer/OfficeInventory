import axios from "axios";

const API_URL = "http://localhost:9001/api/orders";

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

export const getOrders = async () => {

  const response = await axios.get(
    API_URL,
    getAuthConfig()
  );

  return response.data;
};

export const getOrderById = async (id) => {

  if (!id) {
    throw new Error("Order ID is missing");
  }

  const response = await axios.get(
    `${API_URL}/${id}`,
    getAuthConfig()
  );

  return response.data;
};

export const createOrder = async (order) => {

  const response = await axios.post(
    API_URL,
    order,
    getAuthConfig()
  );

  return response.data;
};

export const updateOrder = async (id, order) => {

  if (!id) {
    throw new Error("Order ID is missing");
  }

  const response = await axios.put(
    `${API_URL}/${id}`,
    order,
    getAuthConfig()
  );

  return response.data;
};

export const submitOrder = async (id) => {

  if (!id) {
    throw new Error("Order ID is missing");
  }

  const response = await axios.patch(
    `${API_URL}/${id}/submit`,
    {},
    getAuthConfig()
  );

  return response.data;
};

export const completeOrder = async (
  id,
  transactionReference
) => {

  if (!id) {
    throw new Error("Order ID is missing");
  }

  const response = await axios.post(
    `${API_URL}/${id}/complete`,
    {
      transactionReference
    },
    getAuthConfig()
  );

  return response.data;
};

export const rejectOrder = async (
  id,
  rejectionNote
) => {

  if (!id) {
    throw new Error("Order ID is missing");
  }

  const response = await axios.post(
    `${API_URL}/${id}/reject`,
    {
      rejectionNote
    },
    getAuthConfig()
  );

  return response.data;
};