import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function OrderTable({
  orders,
  role
}) {
  const navigate = useNavigate();

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Order No</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Expiry</TableCell>
          <TableCell>Action</TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              {order.orderNo}
            </TableCell>

            <TableCell>
              <StatusBadge
                status={order.status}
              />
            </TableCell>

            <TableCell>
              {order.expiryDate}
            </TableCell>

            <TableCell>
              <Button
                onClick={() =>
                  navigate(`/orders/${order.id}`)
                }
              >
                View
              </Button>

              {role === "CREATOR" &&
                order.status === "DRAFT" && (
                  <Button
                    onClick={() =>
                      navigate(
                        `/orders/${order.id}/edit`
                      )
                    }
                  >
                    Edit
                  </Button>
                )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}