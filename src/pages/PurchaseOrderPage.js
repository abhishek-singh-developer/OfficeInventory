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
  Chip,
  Alert,
  Box
} from "@mui/material";

import Navbar from "../components/NavBar";

import {
  getOrders
} from "../service/orderService";

export default function PurchaserOrderPage() {

  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState("");

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {

    try {

      setLoading(true);
      setErrorMessage("");

      const response = await getOrders();

      console.log(
        "PURCHASER ORDERS RESPONSE:",
        response
      );

      const orderList =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

      setOrders(orderList);

    } catch (error) {

      console.error(
        "Failed to load purchaser orders:",
        error
      );

      setErrorMessage(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Failed to load orders."
      );

      setOrders([]);

    } finally {

      setLoading(false);

    }
  };

  // =========================================================
  // VIEW ORDER
  // =========================================================

  const handleView = (order) => {

    console.log(
      "VIEW ORDER:",
      order
    );

    /*
     * Make sure an ID exists before navigating.
     */

    const orderId =
      order?.id ||
      order?.orderId;

    if (!orderId) {

      console.error(
        "Order ID is missing:",
        order
      );

      setErrorMessage(
        "Unable to open order because Order ID is missing."
      );

      return;
    }

    navigate(
      `/purchaser/orders/${orderId}`
    );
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

        <Typography
          variant="h4"
          sx={{ mb: 3 }}
        >
          Purchaser Orders
        </Typography>

        {/* ERROR */}

        {errorMessage && (

          <Alert
            severity="error"
            sx={{ mb: 3 }}
            onClose={() =>
              setErrorMessage("")
            }
          >
            {errorMessage}
          </Alert>

        )}

        {/* LOADING */}

        {loading ? (

          <Typography>
            Loading orders...
          </Typography>

        ) : (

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

                {orders.map((order, index) => {

                  const orderId =
                    order?.id ||
                    order?.orderId;

                  return (

                    <TableRow
                      key={
                        orderId ||
                        index
                      }
                    >

                      {/* ORDER NO */}

                      <TableCell>
                        {order?.orderNo || "-"}
                      </TableCell>

                      {/* ITEMS */}

                      <TableCell>

                        {Array.isArray(
                          order?.items
                        ) &&
                        order.items.length > 0 ? (

                          <Box>

                            {order.items.map(
                              (item, itemIndex) => (

                                <Typography
                                  key={
                                    item?.id ||
                                    itemIndex
                                  }
                                  variant="body2"
                                  sx={{
                                    mb: 0.5
                                  }}
                                >

                                  <strong>
                                    {item?.itemName || "-"}
                                  </strong>

                                  {" × "}

                                  {item?.quantity ?? 0}

                                </Typography>

                              )
                            )}

                          </Box>

                        ) : (
                          "-"
                        )}

                      </TableCell>

                      {/* STATUS */}

                      <TableCell>

                        <Chip
                          label={
                            order?.status ||
                            "-"
                          }
                          color={getStatusColor(
                            order?.status
                          )}
                          size="small"
                        />

                      </TableCell>

                      {/* EXPIRY */}

                      <TableCell>
                        {order?.expiryDate || "-"}
                      </TableCell>

                      {/* CREATED BY */}

                      <TableCell>
                        {order?.createdBy?.username ||
                          order?.createdBy?.email ||
                          "-"}
                      </TableCell>

                      {/* ACTIONS */}

                      <TableCell>

                        <Button
                          variant="outlined"
                          size="small"
                          disabled={!orderId}
                          onClick={() =>
                            handleView(order)
                          }
                        >
                          View
                        </Button>

                      </TableCell>

                    </TableRow>

                  );
                })}

                {/* EMPTY */}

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

        )}

      </Container>
    </>
  );
}