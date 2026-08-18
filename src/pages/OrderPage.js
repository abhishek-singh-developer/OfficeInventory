import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Container,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from "@mui/material";

import Navbar from "../components/NavBar";

import {
  getOrders,
  submitOrder
} from "../service/orderService";

export default function OrderPage() {

  const navigate = useNavigate();

  // =========================================================
  // ORDERS
  // =========================================================

  const [orders, setOrders] = useState([]);

  const [submittingOrderId, setSubmittingOrderId] =
    useState(null);

  // =========================================================
  // MESSAGE DIALOG
  // =========================================================

  const [messageDialogOpen, setMessageDialogOpen] =
    useState(false);

  const [message, setMessage] = useState("");

  const [messageType, setMessageType] =
    useState("info");

  // =========================================================
  // CONFIRMATION DIALOG
  // =========================================================

  const [confirmDialogOpen, setConfirmDialogOpen] =
    useState(false);

  const [selectedOrderId, setSelectedOrderId] =
    useState(null);

  // =========================================================
  // GET LOGGED-IN USER
  // =========================================================

  const getLoggedInUser = () => {

    const username =
      localStorage.getItem("username");

    if (username) {
      return username;
    }

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwt") ||
      localStorage.getItem("accessToken");

    if (!token) {
      return null;
    }

    try {

      const payload = token.split(".")[1];

      const decodedPayload =
        JSON.parse(
          atob(
            payload
              .replace(/-/g, "+")
              .replace(/_/g, "/")
          )
        );

      return decodedPayload.sub || null;

    } catch (error) {

      console.error(
        "Unable to extract username from JWT:",
        error
      );

      return null;
    }
  };

  // =========================================================
  // GET ROLE
  // =========================================================

  const getUserRole = () => {

    /*
     * First check localStorage role
     */

    const storedRole =
      localStorage.getItem("role");

    if (storedRole) {

      return storedRole
        .replace("ROLE_", "")
        .trim()
        .toUpperCase();
    }

    /*
     * Otherwise extract role from JWT
     */

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwt") ||
      localStorage.getItem("accessToken");

    if (!token) {
      return null;
    }

    try {

      const payload =
        token.split(".")[1];

      const decodedPayload =
        JSON.parse(
          atob(
            payload
              .replace(/-/g, "+")
              .replace(/_/g, "/")
          )
        );

      /*
       * Your JWT contains:
       *
       * "role": "ROLE_MANAGER"
       */

      const jwtRole =
        decodedPayload.role;

      if (!jwtRole) {
        return null;
      }

      return jwtRole
        .replace("ROLE_", "")
        .trim()
        .toUpperCase();

    } catch (error) {

      console.error(
        "Unable to extract role from JWT:",
        error
      );

      return null;
    }
  };

  const role = getUserRole();

  const loggedInUser = getLoggedInUser();

  const isAdmin =
    role === "ADMIN";

  const isCreator =
    role === "CREATOR";

  const isManager =
    role === "MANAGER";

  console.log("================================");
  console.log("Logged in user:", loggedInUser);
  console.log("Logged in role:", role);
  console.log("Is Admin:", isAdmin);
  console.log("Is Creator:", isCreator);
  console.log("Is Manager:", isManager);
  console.log("================================");

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {

    try {

      const data = await getOrders();

      console.log(
        "Orders API response:",
        data
      );

      setOrders(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : []
      );

    } catch (error) {

      console.error(
        "Failed to load orders:",
        error
      );

      setOrders([]);

      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Failed to load orders.";

      showMessage(
        errorMessage,
        "error"
      );
    }
  };

  // =========================================================
  // CREATE ORDER
  // ADMIN + CREATOR
  // =========================================================

  const handleCreateOrder = () => {

    if (!isAdmin && !isCreator) {

      showMessage(
        "You are not authorized to create an order.",
        "error"
      );

      return;
    }

    navigate("/orders/new");
  };

  // =========================================================
  // CHECK WHETHER CREATOR CAN EDIT
  // =========================================================

  const canCreatorEdit = (order) => {

    /*
     * Only draft can be edited.
     */

    if (order.status !== "DRAFT") {
      return false;
    }

    /*
     * ADMIN can edit any draft.
     */

    if (isAdmin) {
      return true;
    }

    /*
     * CREATOR can edit only his own draft.
     */

    if (isCreator) {

      const createdByUsername =
        order.createdBy?.username;

      if (!createdByUsername || !loggedInUser) {
        return false;
      }

      return (
        createdByUsername.toLowerCase() ===
        loggedInUser.toLowerCase()
      );
    }

    return false;
  };

  // =========================================================
  // EDIT ORDER
  // =========================================================

  const handleEditOrder = (order) => {

    if (!canCreatorEdit(order)) {

      showMessage(
        "You are not authorized to edit this order.",
        "error"
      );

      return;
    }

    navigate(`/orders/${order.id}/edit`);
  };

  // =========================================================
  // SUBMIT CLICK
  // MANAGER ONLY
  // =========================================================

  const handleSubmitClick = (orderId) => {

    if (!isManager) {

      showMessage(
        "You are not authorized to submit this order.",
        "error"
      );

      return;
    }

    setSelectedOrderId(orderId);

    setConfirmDialogOpen(true);
  };

  // =========================================================
  // CANCEL SUBMIT
  // =========================================================

  const handleCancelSubmit = () => {

    setSelectedOrderId(null);

    setConfirmDialogOpen(false);
  };

  // =========================================================
  // CONFIRM SUBMIT
  // =========================================================

  const handleConfirmSubmit = async () => {

    if (!selectedOrderId) {
      return;
    }

    const orderId =
      selectedOrderId;

    try {

      setConfirmDialogOpen(false);

      setSubmittingOrderId(orderId);

      const response =
        await submitOrder(orderId);

      console.log(
        "Submit order response:",
        response
      );

      /*
       * IMPORTANT:
       *
       * Your backend returns:
       *
       * {
       *   "success": false,
       *   "message": "Item already exists..."
       * }
       *
       * Axios does NOT consider this an HTTP error
       * if HTTP status is 200.
       *
       * Therefore we MUST check success manually.
       */

      if (response?.success === false) {

        showMessage(
          response.message ||
          "Failed to submit order.",
          "error"
        );

        return;
      }

      /*
       * If your service unwraps response.data,
       * this also handles:
       *
       * response = {
       *   data: {
       *      success: false
       *   }
       * }
       */

      if (response?.data?.success === false) {

        showMessage(
          response.data.message ||
          "Failed to submit order.",
          "error"
        );

        return;
      }

      /*
       * Only show success when backend
       * actually says it succeeded.
       */

      showMessage(
        "Order submitted successfully.",
        "success"
      );

      await loadOrders();

    } catch (error) {

      console.error(
        "Failed to submit order:",
        error
      );

      const responseData =
        error?.response?.data;

      let errorMessage =
        "Failed to submit order.";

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

      setSubmittingOrderId(null);

      setSelectedOrderId(null);
    }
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
  // UI
  // =========================================================

  return (
    <>
      <Navbar />

      <Container sx={{ mt: 4 }}>

        {/* =================================================
            TITLE
            ================================================= */}

        <Typography
          variant="h4"
          sx={{ mb: 3 }}
        >
          Orders
        </Typography>

        {/* =================================================
            CREATE ORDER
            ADMIN + CREATOR
            ================================================= */}

        {(isAdmin || isCreator) && (

          <Button
            variant="contained"
            onClick={handleCreateOrder}
            sx={{ mb: 3 }}
          >
            Create Order
          </Button>

        )}

        {/* =================================================
            ORDERS TABLE
            ================================================= */}

        <Paper>

          <Table>

            <TableHead>

              <TableRow>

                <TableCell>
                  Order No
                </TableCell>

                <TableCell>
                  Items
                </TableCell>

                <TableCell>
                  Status
                </TableCell>

                <TableCell>
                  Expiry Date
                </TableCell>

                <TableCell>
                  Created By
                </TableCell>

                <TableCell>
                  Actions
                </TableCell>

              </TableRow>

            </TableHead>

            <TableBody>

              {orders.map((order) => {

                const canEdit =
                  canCreatorEdit(order);

                return (

                  <TableRow
                    key={order.id}
                  >

                    {/* =====================================
                        ORDER NUMBER
                        ===================================== */}

                    <TableCell>
                      {order.orderNo || "-"}
                    </TableCell>

                    {/* =====================================
                        ITEMS
                        ===================================== */}

                    <TableCell>

                      {order.items &&
                      order.items.length > 0 ? (

                        <div>

                          {order.items.map(
                            (item) => (

                              <div
                                key={item.id}
                                style={{
                                  marginBottom:
                                    "4px"
                                }}
                              >

                                <strong>
                                  {item.itemName}
                                </strong>

                                {" × "}

                                {item.quantity}

                              </div>

                            )
                          )}

                        </div>

                      ) : (
                        "-"
                      )}

                    </TableCell>

                    {/* =====================================
                        STATUS
                        ===================================== */}

                    <TableCell>
                      {order.status || "-"}
                    </TableCell>

                    {/* =====================================
                        EXPIRY DATE
                        ===================================== */}

                    <TableCell>
                      {order.expiryDate || "-"}
                    </TableCell>

                    {/* =====================================
                        CREATED BY
                        ===================================== */}

                    <TableCell>
                      {order.createdBy?.username || "-"}
                    </TableCell>

                    {/* =====================================
                        ACTIONS
                        ===================================== */}

                    <TableCell>

                      {/* -----------------------------------
                          ADMIN / CREATOR EDIT
                          ----------------------------------- */}

                      {canEdit && (

                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() =>
                            handleEditOrder(order)
                          }
                          sx={{
                            mr: 1
                          }}
                        >
                          Edit
                        </Button>

                      )}

                      {/* -----------------------------------
                          MANAGER SUBMIT
                          ----------------------------------- */}

                      {isManager &&
                      order.status === "DRAFT" && (

                        <Button
                          variant="contained"
                          size="small"
                          onClick={() =>
                            handleSubmitClick(
                              order.id
                            )
                          }
                          disabled={
                            submittingOrderId ===
                            order.id
                          }
                        >

                          {submittingOrderId ===
                          order.id
                            ? "Submitting..."
                            : "Submit"}

                        </Button>

                      )}

                    </TableCell>

                  </TableRow>

                );
              })}

              {/* =========================================
                  NO ORDERS
                  ========================================= */}

              {orders.length === 0 && (

                <TableRow>

                  <TableCell
                    colSpan={6}
                    align="center"
                  >
                    No orders found
                  </TableCell>

                </TableRow>

              )}

            </TableBody>

          </Table>

        </Paper>

      </Container>

      {/* =====================================================
          SUBMIT CONFIRMATION
          ===================================================== */}

      <Dialog
        open={confirmDialogOpen}
        onClose={handleCancelSubmit}
      >

        <DialogTitle>
          Submit Order
        </DialogTitle>

        <DialogContent>

          <Typography>
            Are you sure you want to submit this
            order to the purchaser?
          </Typography>

        </DialogContent>

        <DialogActions>

          <Button
            onClick={handleCancelSubmit}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleConfirmSubmit}
            disabled={!selectedOrderId}
          >
            Submit
          </Button>

        </DialogActions>

      </Dialog>

      {/* =====================================================
          APPLICATION MESSAGE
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