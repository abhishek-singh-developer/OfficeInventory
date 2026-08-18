import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography
} from "@mui/material";
import ItemList from "./ItemList";

export default function OrderForm({
  initialData,
  onSaveDraft,
  onSubmit
}) {
  const [expiryDate, setExpiryDate] = useState(
    initialData?.expiryDate || ""
  );

  const [items, setItems] = useState(
    initialData?.items || [
      {
        itemName: "",
        quantity: 1
      }
    ]
  );

  const payload = {
    expiryDate,
    items
  };

  return (
    <Box>
      <Typography variant="h5" mb={2}>
        Order Form
      </Typography>

      <TextField
        fullWidth
        type="date"
        label="Expiry Date"
        InputLabelProps={{ shrink: true }}
        value={expiryDate}
        onChange={(e) =>
          setExpiryDate(e.target.value)
        }
      />

      <Box mt={3}>
        <ItemList
          items={items}
          setItems={setItems}
        />
      </Box>

      <Box mt={3} display="flex" gap={2}>
        <Button
          variant="outlined"
          onClick={() =>
            onSaveDraft(payload)
          }
        >
          Save Draft
        </Button>

        <Button
          variant="contained"
          onClick={() =>
            onSubmit(payload)
          }
        >
          Submit
        </Button>
      </Box>
    </Box>
  );
}