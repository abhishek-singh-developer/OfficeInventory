import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  TextField
} from "@mui/material";

import Navbar from "../components/NavBar";

import {
  getOrderById,
  completeOrder,
  rejectOrder
} from "../service/orderService";

export default function PurchaserOrderDetailsPage() {

  const { id } = useParams();
  const navigate = useNavigate();

  // =========================================================
  // ORDER STATE
  // =========================================================

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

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
  // COMPLETE DIALOG
  // =========================================================

  const [completeDialogOpen, setCompleteDialogOpen] =
    useState(false);

  const [transactionReference, setTransactionReference] =
    useState("");

  // =========================================================
  // REJECT DIALOG
  // =========================================================

  const [rejectDialogOpen, setRejectDialogOpen] =
    useState(false);

  const [rejectionNote, setRejectionNote] =
    useState("");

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
  // BACK TO PURCHASER ORDERS
  // =========================================================

  const handleBack = () => {
    navigate("/purchaser/orders");
  };

  // =========================================================
  // LOAD ORDER
  // =========================================================

  useEffect(() => {

    if (!id) {

      showMessage(
        "Order ID is missing.",
        "error"
      );

      setLoading(false);

      return;
    }

    loadOrder();

  }, [id]);

  const loadOrder = async () => {

    try {

      setLoading(true);

      console.log(
        "Loading purchaser order:",
        id
      );

      const response =
        await getOrderById(id);

      console.log(
        "PURCHASER ORDER DETAILS:",
        response
      );

      /*
       * Support both:
       *
       * Direct response:
       * {
       *   id: "...",
       *   items: [...]
       * }
       *
       * Wrapped response:
       * {
       *   data: {
       *      id: "...",
       *      items: [...]
       *   }
       * }
       */

      const orderData =
        response?.data &&
        !Array.isArray(response.data)
          ? response.data
          : response;

      setOrder(orderData);

    } catch (error) {

      console.error(
        "Failed to load order:",
        error
      );

      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Failed to load order.";

      showMessage(
        errorMessage,
        "error"
      );

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // OPEN COMPLETE DIALOG
  // =========================================================

  const handleCompleteClick = () => {

    setTransactionReference("");

    setCompleteDialogOpen(true);
  };

  // =========================================================
  // COMPLETE ORDER
  // =========================================================

  const handleComplete = async () => {

    if (!order?.id) {

      showMessage(
        "Order ID is missing.",
        "error"
      );

      return;
    }

    if (!transactionReference.trim()) {

      showMessage(
        "Please enter transaction reference.",
        "error"
      );

      return;
    }

    try {

      setProcessing(true);

      const response =
        await completeOrder(
          order.id,
          transactionReference.trim()
        );

      console.log(
        "COMPLETE ORDER RESPONSE:",
        response
      );

      /*
       * Backend may return HTTP 200 with:
       *
       * {
       *   success: false,
       *   message: "You are not authorized..."
       * }
       *
       * Therefore check success explicitly.
       */

      if (response?.success === false) {

        setCompleteDialogOpen(false);

        showMessage(
          response.message ||
          "Unable to complete order.",
          "error"
        );

        return;
      }

      setCompleteDialogOpen(false);

      /*
       * If backend returns the updated order,
       * update directly.
       *
       * Otherwise reload the order.
       */

      if (response?.id) {
        setOrder(response);
      } else if (response?.data?.id) {
        setOrder(response.data);
      } else {
        await loadOrder();
      }

      showMessage(
        response?.message ||
        "Order completed successfully.",
        "success"
      );

    } catch (error) {

      console.error(
        "Failed to complete order:",
        error
      );

      setCompleteDialogOpen(false);

      const responseData =
        error?.response?.data;

      let errorMessage =
        "Failed to complete order.";

      if (responseData?.message) {

        errorMessage =
          responseData.message;

      } else if (responseData?.error) {

        errorMessage =
          responseData.error;

      } else if (
        typeof responseData === "string"
      ) {

        errorMessage =
          responseData;
      }

      showMessage(
        errorMessage,
        "error"
      );

    } finally {

      setProcessing(false);

    }
  };

  // =========================================================
  // OPEN REJECT DIALOG
  // =========================================================

  const handleRejectClick = () => {

    setRejectionNote("");

    setRejectDialogOpen(true);
  };

  // =========================================================
  // REJECT ORDER
  // =========================================================

  const handleReject = async () => {

    if (!order?.id) {

      showMessage(
        "Order ID is missing.",
        "error"
      );

      return;
    }

    if (!rejectionNote.trim()) {

      showMessage(
        "Please enter a rejection note.",
        "error"
      );

      return;
    }

    try {

      setProcessing(true);

      const response =
        await rejectOrder(
          order.id,
          rejectionNote.trim()
        );

      console.log(
        "REJECT ORDER RESPONSE:",
        response
      );

      /*
       * Handle:
       *
       * {
       *   success: false,
       *   message: "..."
       * }
       */

      if (response?.success === false) {

        setRejectDialogOpen(false);

        showMessage(
          response.message ||
          "Unable to reject order.",
          "error"
        );

        return;
      }

      setRejectDialogOpen(false);

      if (response?.id) {
        setOrder(response);
      } else if (response?.data?.id) {
        setOrder(response.data);
      } else {
        await loadOrder();
      }

      showMessage(
        response?.message ||
        "Order rejected successfully.",
        "success"
      );

    } catch (error) {

      console.error(
        "Failed to reject order:",
        error
      );

      setRejectDialogOpen(false);

      const responseData =
        error?.response?.data;

      let errorMessage =
        "Failed to reject order.";

      if (responseData?.message) {

        errorMessage =
          responseData.message;

      } else if (responseData?.error) {

        errorMessage =
          responseData.error;

      } else if (
        typeof responseData === "string"
      ) {

        errorMessage =
          responseData;
      }

      showMessage(
        errorMessage,
        "error"
      );

    } finally {

      setProcessing(false);

    }
  };

  // =========================================================
  // STATUS COLOR
  // =========================================================

  const getStatusColor = (status) => {

    switch (status) {

      case "DRAFT":
        return "default";

      case "SUBMITTED":
        return "primary";

      case "COMPLETED":
        return "success";

      case "REJECTED":
        return "error";

      default:
        return "default";
    }
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <>
        <Navbar />

        <Container sx={{ mt: 4 }}>

          <Typography>
            Loading order...
          </Typography>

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

          <Typography>
            Order not found.
          </Typography>

          <Button
            sx={{ mt: 2 }}
            variant="contained"
            onClick={handleBack}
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
            Purchaser Order Details
          </Typography>

          {/* BACK BUTTON */}

          <Button
            variant="outlined"
            onClick={handleBack}
          >
            Back
          </Button>

        </Box>

        <Paper sx={{ p: 3 }}>

          {/* =================================================
              ORDER INFORMATION TABLE
              ================================================= */}

          <Typography
            variant="h6"
            sx={{ mb: 2 }}
          >
            Order Information
          </Typography>

          <Table>

            <TableBody>

              {/* Order No */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold",
                    width: "30%"
                  }}
                >
                  Order No
                </TableCell>

                <TableCell>
                  {order.orderNo || "-"}
                </TableCell>

              </TableRow>

              {/* Status */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold"
                  }}
                >
                  Status
                </TableCell>

                <TableCell>

                  <Chip
                    label={
                      order.status || "-"
                    }
                    color={getStatusColor(
                      order.status
                    )}
                  />

                </TableCell>

              </TableRow>

              {/* Expiry Date */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold"
                  }}
                >
                  Expiry Date
                </TableCell>

                <TableCell>
                  {order.expiryDate || "-"}
                </TableCell>

              </TableRow>

              {/* Created By */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold"
                  }}
                >
                  Created By
                </TableCell>

                <TableCell>
                  {order.createdBy?.username ||
                    order.createdBy?.email ||
                    "-"}
                </TableCell>

              </TableRow>

              {/* Transaction Reference */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold"
                  }}
                >
                  Transaction Reference
                </TableCell>

                <TableCell>
                  {order.transactionReference ||
                    "-"}
                </TableCell>

              </TableRow>

              {/* Rejection Note */}

              <TableRow>

                <TableCell
                  sx={{
                    fontWeight: "bold"
                  }}
                >
                  Rejection Note
                </TableCell>

                <TableCell>
                  {order.rejectionNote ||
                    "-"}
                </TableCell>

              </TableRow>

            </TableBody>

          </Table>

          <Divider sx={{ my: 3 }} />

          {/* =================================================
              ITEMS TABLE - READ ONLY
              ================================================= */}

          <Typography
            variant="h6"
            sx={{ mb: 2 }}
          >
            Items
          </Typography>

          <Table>

            <TableHead>

              <TableRow>

                <TableCell>
                  #
                </TableCell>

                <TableCell>
                  Item Name
                </TableCell>

                <TableCell>
                  Quantity
                </TableCell>

              </TableRow>

            </TableHead>

            <TableBody>

              {Array.isArray(order.items) &&
              order.items.length > 0 ? (

                order.items.map(
                  (item, index) => (

                    <TableRow
                      key={
                        item?.id ||
                        index
                      }
                    >

                      <TableCell>
                        {index + 1}
                      </TableCell>

                      <TableCell>
                        {item?.itemName ||
                          "-"}
                      </TableCell>

                      <TableCell>
                        {item?.quantity ??
                          "-"}
                      </TableCell>

                    </TableRow>

                  )
                )

              ) : (

                <TableRow>

                  <TableCell
                    colSpan={3}
                    align="center"
                  >
                    No items found
                  </TableCell>

                </TableRow>

              )}

            </TableBody>

          </Table>

          <Divider sx={{ my: 3 }} />

          {/* =================================================
              ACTIONS
              ================================================= */}

          {order.status === "SUBMITTED" && (

            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 2
              }}
            >

              <Button
                variant="outlined"
                color="error"
                onClick={handleRejectClick}
                disabled={processing}
              >
                Reject
              </Button>

              <Button
                variant="contained"
                onClick={handleCompleteClick}
                disabled={processing}
              >
                Complete
              </Button>

            </Box>

          )}

        </Paper>

      </Container>

      {/* =====================================================
          COMPLETE DIALOG
          ===================================================== */}

      <Dialog
        open={completeDialogOpen}
        onClose={() => {

          if (!processing) {
            setCompleteDialogOpen(false);
          }

        }}
        maxWidth="sm"
        fullWidth
      >

        <DialogTitle>
          Complete Order
        </DialogTitle>

        <DialogContent>

          <Typography sx={{ mb: 2 }}>
            Enter the office transaction reference
            for this order.
          </Typography>

          <TextField
            fullWidth
            label="Transaction Reference"
            value={transactionReference}
            onChange={(e) =>
              setTransactionReference(
                e.target.value
              )
            }
            disabled={processing}
          />

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setCompleteDialogOpen(false)
            }
            disabled={processing}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleComplete}
            disabled={processing}
          >
            {processing
              ? "Processing..."
              : "Complete"}
          </Button>

        </DialogActions>

      </Dialog>

      {/* =====================================================
          REJECT DIALOG
          ===================================================== */}

      <Dialog
        open={rejectDialogOpen}
        onClose={() => {

          if (!processing) {
            setRejectDialogOpen(false);
          }

        }}
        maxWidth="sm"
        fullWidth
      >

        <DialogTitle>
          Reject Order
        </DialogTitle>

        <DialogContent>

          <Typography sx={{ mb: 2 }}>
            Please provide a reason for rejecting
            this order.
          </Typography>

          <TextField
            fullWidth
            multiline
            minRows={4}
            label="Rejection Note"
            value={rejectionNote}
            onChange={(e) =>
              setRejectionNote(
                e.target.value
              )
            }
            disabled={processing}
          />

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setRejectDialogOpen(false)
            }
            disabled={processing}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleReject}
            disabled={processing}
          >
            {processing
              ? "Rejecting..."
              : "Reject"}
          </Button>

        </DialogActions>

      </Dialog>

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