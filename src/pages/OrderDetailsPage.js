import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Container,
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress
} from "@mui/material";

import Navbar from "../components/NavBar";

import {
  getOrderById,
  updateOrder
} from "../service/orderService";

export default function OrderEditPage() {

  const { id } = useParams();
  const navigate = useNavigate();

  // =========================================================
  // ORDER
  // =========================================================

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  // =========================================================
  // MESSAGE DIALOG
  // =========================================================

  const [messageDialogOpen, setMessageDialogOpen] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("info");

  // =========================================================
  // LOAD ORDER
  // =========================================================

  useEffect(() => {

    loadOrder();

  }, [id]);

  const loadOrder = async () => {

    try {

      setLoading(true);

      const response =
        await getOrderById(id);

      console.log(
        "Order details response:",
        response
      );

      /*
       * Handle backend response:
       *
       * {
       *   success: false,
       *   message: "..."
       * }
       */

      if (response?.success === false) {

        showMessage(
          response.message ||
          "Unable to load order.",
          "error"
        );

        return;
      }

      setOrder(response);

    } catch (error) {

      console.error(
        "Failed to load order:",
        error
      );

      const errorMessage =
        getErrorMessage(error);

      showMessage(
        errorMessage,
        "error"
      );

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // ERROR MESSAGE HELPER
  // =========================================================

  const getErrorMessage = (error) => {

    const responseData =
      error?.response?.data;

    if (responseData?.message) {

      return responseData.message;
    }

    if (responseData?.error) {

      return responseData.error;
    }

    if (typeof responseData === "string") {

      return responseData;
    }

    if (error?.message) {

      return error.message;
    }

    return "Something went wrong.";
  };

  // =========================================================
  // SHOW MESSAGE
  // =========================================================

  const showMessage = (
    messageText,
    type = "info"
  ) => {

    setMessage(messageText);

    setMessageType(type);

    setMessageDialogOpen(true);
  };

  // =========================================================
  // CLOSE MESSAGE
  // =========================================================

  const handleCloseMessage = () => {

    setMessageDialogOpen(false);

    setMessage("");

  };

  // =========================================================
  // HANDLE INPUT CHANGE
  // =========================================================

  const handleChange = (field, value) => {

    setOrder((previousOrder) => ({

      ...previousOrder,

      [field]: value

    }));

  };

  // =========================================================
  // UPDATE ORDER
  // =========================================================

  const handleSave = async () => {

    if (!order) {
      return;
    }

    try {

      setSaving(true);

      console.log(
        "Updating order:",
        order.id
      );

      /*
       * Send only the fields required
       * by your backend.
       *
       * Adjust this object according
       * to your OrderRequestDTO.
       */

      const requestData = {

        orderNo: order.orderNo,

        expiryDate: order.expiryDate,

        items: order.items?.map((item) => ({

          id: item.id,

          itemName: item.itemName,

          quantity: item.quantity

        })) || []

      };

      const response =
        await updateOrder(
          order.id,
          requestData
        );

      console.log(
        "Update order response:",
        response
      );

      /*
       * VERY IMPORTANT
       *
       * Backend may return HTTP 200 with:
       *
       * {
       *   "success": false,
       *   "message": "You can only edit your own order"
       * }
       *
       * In that case Axios does NOT throw.
       *
       * Therefore we explicitly check success.
       */

      if (response?.success === false) {

        showMessage(
          response.message ||
          "You are not authorized to update this order.",
          "error"
        );

        return;
      }

      /*
       * Successful update
       */

      showMessage(
        "Order updated successfully.",
        "success"
      );

    } catch (error) {

      console.error(
        "Failed to update order:",
        error
      );

      const errorMessage =
        getErrorMessage(error);

      showMessage(
        errorMessage,
        "error"
      );

    } finally {

      setSaving(false);

    }
  };

  // =========================================================
  // HANDLE ITEM CHANGE
  // =========================================================

  const handleItemChange = (
    itemId,
    field,
    value
  ) => {

    setOrder((previousOrder) => ({

      ...previousOrder,

      items: previousOrder.items?.map(
        (item) =>
          item.id === itemId
            ? {
                ...item,
                [field]: value
              }
            : item
      )

    }));

  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <>
        <Navbar />

        <Container sx={{ mt: 4 }}>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center"
            }}
          >

            <CircularProgress />

          </Box>

        </Container>
      </>
    );
  }

  // =========================================================
  // ORDER NOT FOUND
  // =========================================================

  if (!order) {

    return (
      <>
        <Navbar />

        <Container sx={{ mt: 4 }}>

          <Typography variant="h6">
            Order not found
          </Typography>

          <Button
            sx={{ mt: 2 }}
            variant="contained"
            onClick={() =>
              navigate("/orders")
            }
          >
            Back to Orders
          </Button>

        </Container>
      </>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      <Navbar />

      <Container
        sx={{
          mt: 4,
          mb: 5
        }}
      >

        {/* =================================================
            HEADER
            ================================================= */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3
          }}
        >

          <Typography variant="h4">
            Edit Order
          </Typography>

          <Button
            variant="outlined"
            onClick={() =>
              navigate("/orders")
            }
          >
            Back to Orders
          </Button>

        </Box>

        {/* =================================================
            ORDER
            ================================================= */}

        <Paper sx={{ p: 3 }}>

          {/* =================================================
              ORDER NUMBER
              ================================================= */}

          <TextField
            fullWidth
            label="Order Number"
            value={order.orderNo || ""}
            disabled
            sx={{ mb: 3 }}
          />

          {/* =================================================
              EXPIRY DATE
              ================================================= */}

          <TextField
            fullWidth
            label="Expiry Date"
            type="date"
            value={order.expiryDate || ""}
            onChange={(event) =>
              handleChange(
                "expiryDate",
                event.target.value
              )
            }
            InputLabelProps={{
              shrink: true
            }}
            sx={{ mb: 3 }}
          />

          {/* =================================================
              STATUS
              ================================================= */}

          <TextField
            fullWidth
            label="Status"
            value={order.status || ""}
            disabled
            sx={{ mb: 3 }}
          />

          {/* =================================================
              ITEMS
              ================================================= */}

          <Typography
            variant="h6"
            sx={{ mb: 2 }}
          >
            Items
          </Typography>

          {order.items &&
          order.items.length > 0 ? (

            order.items.map((item) => (

              <Box
                key={item.id}
                sx={{
                  display: "flex",
                  gap: 2,
                  mb: 2
                }}
              >

                <TextField
                  fullWidth
                  label="Item Name"
                  value={
                    item.itemName || ""
                  }
                  onChange={(event) =>
                    handleItemChange(
                      item.id,
                      "itemName",
                      event.target.value
                    )
                  }
                />

                <TextField
                  label="Quantity"
                  type="number"
                  value={
                    item.quantity ?? ""
                  }
                  onChange={(event) =>
                    handleItemChange(
                      item.id,
                      "quantity",
                      event.target.value
                    )
                  }
                  sx={{
                    width: 180
                  }}
                />

              </Box>

            ))

          ) : (

            <Typography
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              No items found.
            </Typography>

          )}

          {/* =================================================
              ACTIONS
              ================================================= */}

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              mt: 4
            }}
          >

            <Button
              variant="outlined"
              onClick={() =>
                navigate("/orders")
              }
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
            >

              {saving ? (
                <>
                  <CircularProgress
                    size={20}
                    sx={{ mr: 1 }}
                  />

                  Saving...
                </>
              ) : (
                "Save Changes"
              )}

            </Button>

          </Box>

        </Paper>

      </Container>

      {/* =====================================================
          APPLICATION MESSAGE DIALOG
          ===================================================== */}

      <Dialog
        open={messageDialogOpen}
        onClose={handleCloseMessage}
        maxWidth="sm"
        fullWidth
      >

        <DialogTitle>

          {messageType === "success"
            ? "Success"
            : messageType === "error"
              ? "Error"
              : "Message"}

        </DialogTitle>

        <DialogContent>

          <Alert
            severity={messageType}
            sx={{ mt: 1 }}
          >
            {message}
          </Alert>

        </DialogContent>

        <DialogActions>

          <Button
            variant="contained"
            onClick={handleCloseMessage}
          >
            OK
          </Button>

        </DialogActions>

      </Dialog>

    </>
  );
}