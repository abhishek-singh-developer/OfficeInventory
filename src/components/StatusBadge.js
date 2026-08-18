import { Chip } from "@mui/material";

export default function StatusBadge({ status }) {
  return (
    <Chip
      label={status}
      color={
        status === "COMPLETED"
          ? "success"
          : status === "REJECTED"
          ? "error"
          : status === "SUBMITTED"
          ? "primary"
          : "default"
      }
    />
  );
}