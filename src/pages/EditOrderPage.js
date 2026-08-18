import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from "@mui/material";

import {
  getOrderById,
  updateOrder
} from "../service/orderService";

export default function EditOrderPage() {

  const { id } = useParams();
  const navigate = useNavigate();

  // =========================================================
  // ORDER STATE
  // =========================================================

  const [expiryDate, setExpiryDate] = useState("");
  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // =========================================================
  // MESSAGE DIALOG STATE
  // =========================================================

  const [messageDialogOpen, setMessageDialogOpen] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("info");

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
  // EXTRACT ERROR MESSAGE
  // =========================================================

  const getErrorMessage = (error) => {

    const responseData =
      error?.response?.data;

    /*
     * Backend:
     *
     * {
     *   "success": false,
     *   "message": "You can only edit your own order"
     * }
     */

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
        "GET ORDER BY ID RESPONSE:",
        response
      );

      /*
       * Handle both:
       *
       * {
       *   id: "...",
       *   expiryDate: "...",
       *   items: [...]
       * }
       *
       * and:
       *
       * {
       *   data: {
       *      id: "...",
       *      expiryDate: "...",
       *      items: [...]
       *   }
       * }
       */

      const order =
        response?.data &&
        !Array.isArray(response.data)
          ? response.data
          : response;

      /*
       * Backend may return:
       *
       * {
       *   success: false,
       *   message: "..."
       * }
       */

      if (order?.success === false) {

        showMessage(
          order.message ||
          "Unable to load order.",
          "error"
        );

        return;
      }

      console.log(
        "EDIT ORDER:",
        order
      );

      console.log(
        "EDIT ORDER ITEMS:",
        order?.items
      );

      setExpiryDate(
        order?.expiryDate || ""
      );

      setItems(
        Array.isArray(order?.items)
          ? order.items
          : []
      );

    } catch (error) {

      console.error(
        "Failed to load order:",
        error
      );

      showMessage(
        getErrorMessage(error),
        "error"
      );

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // UPDATE ITEM
  // =========================================================

  const updateItem = (
    index,
    field,
    value
  ) => {

    setItems((previousItems) =>
      previousItems.map(
        (item, itemIndex) =>
          itemIndex === index
            ? {
                ...item,
                [field]: value
              }
            : item
      )
    );

  };

  // =========================================================
  // ADD ITEM
  // =========================================================

  const addItem = () => {

    setItems((previousItems) => [

      ...previousItems,

      {
        itemName: "",
        quantity: 1
      }

    ]);

  };

  // =========================================================
  // REMOVE ITEM
  // =========================================================

  const removeItem = (index) => {

    setItems((previousItems) =>
      previousItems.filter(
        (_, itemIndex) =>
          itemIndex !== index
      )
    );

  };

  // =========================================================
  // SAVE CHANGES
  // =========================================================

  const saveChanges = async () => {

    // -------------------------------------------------------
    // Validate expiry date
    // -------------------------------------------------------

    if (!expiryDate) {

      showMessage(
        "Please select expiry date.",
        "error"
      );

      return;
    }

    // -------------------------------------------------------
    // Validate items
    // -------------------------------------------------------

    if (items.length === 0) {

      showMessage(
        "Please add at least one item.",
        "error"
      );

      return;
    }

    // -------------------------------------------------------
    // Validate item names
    // -------------------------------------------------------

    const invalidItem =
      items.find(
        (item) =>
          !item.itemName ||
          item.itemName.trim() === ""
      );

    if (invalidItem) {

      showMessage(
        "Please enter item name for all items.",
        "error"
      );

      return;
    }

    // -------------------------------------------------------
    // Validate quantities
    // -------------------------------------------------------

    const invalidQuantity =
      items.find(
        (item) =>
          !item.quantity ||
          Number(item.quantity) <= 0
      );

    if (invalidQuantity) {

      showMessage(
        "Quantity must be greater than 0.",
        "error"
      );

      return;
    }

    try {

      setSaving(true);

      const requestData = {

        expiryDate,

        items: items.map((item) => ({

          /*
           * Don't send ID if your backend
           * creates/replaces order items.
           *
           * If your backend requires ID,
           * add:
           *
           * id: item.id
           */

          itemName:
            item.itemName.trim(),

          quantity:
            Number(item.quantity)

        }))

      };

      console.log(
        "UPDATE ORDER REQUEST:",
        requestData
      );

      const response =
        await updateOrder(
          id,
          requestData
        );

      console.log(
        "UPDATE ORDER RESPONSE:",
        response
      );

      // =====================================================
      // IMPORTANT
      //
      // Backend can return HTTP 200:
      //
      // {
      //   "success": false,
      //   "message": "You can only edit your own order"
      // }
      //
      // Axios will NOT throw an exception in this case.
      // Therefore check success manually.
      // =====================================================

      if (response?.success === false) {

        showMessage(
          response.message ||
          "You are not authorized to update this order.",
          "error"
        );

        return;
      }

      // =====================================================
      // SUCCESS
      // =====================================================

      showMessage(
        "Order updated successfully.",
        "success"
      );

    } catch (error) {

      console.error(
        "Failed to update order:",
        error
      );

      showMessage(
        getErrorMessage(error),
        "error"
      );

    } finally {

      setSaving(false);

    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <Container sx={{ mt: 4 }}>

        <Typography>
          Loading order...
        </Typography>

      </Container>
    );

  }

  // =========================================================
  // PAGE
  // =========================================================

  return (
    <>
      <Container sx={{ mt: 4, mb: 5 }}>

        {/* =================================================
            PAGE TITLE
            ================================================= */}

        <Typography
          variant="h4"
          sx={{ mb: 3 }}
        >
          Edit Order
        </Typography>

        {/* =================================================
            ORDER FORM
            ================================================= */}

        <Paper sx={{ p: 3 }}>

          {/* =================================================
              EXPIRY DATE
              ================================================= */}

          <Box sx={{ mb: 4 }}>

            <Typography
              variant="body2"
              sx={{
                mb: 1,
                color: "text.secondary"
              }}
            >
              Expiry Date
            </Typography>

            <TextField
              type="date"
              value={expiryDate}
              onChange={(e) =>
                setExpiryDate(
                  e.target.value
                )
              }
              fullWidth
              disabled={saving}
            />

          </Box>

          {/* =================================================
              ITEMS
              ================================================= */}

          <Typography
            variant="h6"
            sx={{ mb: 2 }}
          >
            Items
          </Typography>

          {items.map((item, index) => (

            <Box
              key={item.id || index}
              sx={{
                display: "flex",
                gap: 2,
                mb: 2,
                alignItems: "center"
              }}
            >

              {/* ITEM NAME */}

              <TextField
                label="Item Name"
                value={
                  item.itemName || ""
                }
                onChange={(e) =>
                  updateItem(
                    index,
                    "itemName",
                    e.target.value
                  )
                }
                fullWidth
                disabled={saving}
              />

              {/* QUANTITY */}

              <TextField
                label="Quantity"
                type="number"
                value={
                  item.quantity ?? 1
                }
                onChange={(e) =>
                  updateItem(
                    index,
                    "quantity",
                    Number(e.target.value)
                  )
                }
                sx={{
                  width: 150
                }}
                disabled={saving}
              />

              {/* REMOVE */}

              <Button
                color="error"
                variant="outlined"
                onClick={() =>
                  removeItem(index)
                }
                disabled={saving}
              >
                Remove
              </Button>

            </Box>

          ))}

          {/* NO ITEMS */}

          {items.length === 0 && (

            <Typography
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              No items found.
            </Typography>

          )}

          {/* =================================================
              BUTTONS
              ================================================= */}

          <Box sx={{ mt: 3 }}>

            <Button
              variant="outlined"
              onClick={addItem}
              sx={{ mr: 2 }}
              disabled={saving}
            >
              Add Item
            </Button>

            <Button
              variant="outlined"
              onClick={() =>
                navigate("/orders")
              }
              sx={{ mr: 2 }}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={saveChanges}
              disabled={saving}
            >

              {saving
                ? "Saving..."
                : "Save Changes"}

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