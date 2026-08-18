import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Button
} from "@mui/material";

export default function ItemList({ items, setItems }) {
  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        itemName: "",
        quantity: 1
      }
    ]);
  };

  const deleteItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  return (
    <>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Item</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>

        <TableBody>
          {items.map((item, index) => (
            <TableRow key={index}>
              <TableCell>
                <TextField
                  fullWidth
                  value={item.itemName}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "itemName",
                      e.target.value
                    )
                  }
                />
              </TableCell>

              <TableCell>
                <TextField
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "quantity",
                      Number(e.target.value)
                    )
                  }
                />
              </TableCell>

              <TableCell>
                <Button
                  color="error"
                  onClick={() => deleteItem(index)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Button
        sx={{ mt: 2 }}
        variant="outlined"
        onClick={addItem}
      >
        Add Item
      </Button>
    </>
  );
}