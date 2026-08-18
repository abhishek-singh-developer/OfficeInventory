import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Box
} from "@mui/material";

import { createOrder } from "../service/orderService";

export default function CreateOrderPage() {

  const navigate = useNavigate();

  const [expiryDate, setExpiryDate] = useState("");

  const [items, setItems] = useState([
    {
      itemName: "",
      quantity: 1
    }
  ]);

  const addItem = () => {

    setItems([
      ...items,
      {
        itemName: "",
        quantity: 1
      }
    ]);
  };

  const updateItem = (index, field, value) => {

    const updatedItems = [...items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    };

    setItems(updatedItems);
  };

  const saveDraft = async () => {

    try {

      await createOrder({
        expiryDate,
        items
      });

      navigate("/orders");

    } catch (error) {

      console.error(
        "Failed to create order",
        error
      );

    }
  };

  return (
    <Container sx={{ mt: 4 }}>

      <Typography
        variant="h4"
        sx={{ mb: 3 }}
      >
        Create Order
      </Typography>

      <Paper sx={{ p: 3 }}>

        {/* Expiry Date */}
        <Box sx={{ mb: 3 }}>

          <Typography
            variant="body1"
            sx={{
              mb: 1,
              fontWeight: 500
            }}
          >
            Expiry Date
          </Typography>

          <TextField
            type="date"
            value={expiryDate}
            onChange={(e) =>
              setExpiryDate(e.target.value)
            }
            fullWidth
          />

        </Box>

        {/* Items */}
        <Typography
          variant="h6"
          sx={{
            mt: 4,
            mb: 2
          }}
        >
          Items
        </Typography>

        {items.map((item, index) => (

          <Box
            key={index}
            sx={{
              display: "flex",
              gap: 2,
              mb: 2,
              alignItems: "center"
            }}
          >

            <TextField
              label="Item Name"
              value={item.itemName || ""}
              onChange={(e) =>
                updateItem(
                  index,
                  "itemName",
                  e.target.value
                )
              }
              fullWidth
            />

            <TextField
              label="Quantity"
              type="number"
              value={item.quantity ?? 1}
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
            />

          </Box>

        ))}

        {/* Buttons */}
        <Box sx={{ mt: 3 }}>

          <Button
            variant="outlined"
            onClick={addItem}
            sx={{ mr: 2 }}
          >
            Add Item
          </Button>

          <Button
            variant="contained"
            onClick={saveDraft}
          >
            Save Draft
          </Button>

        </Box>

      </Paper>

    </Container>
  );
}