import { useState } from "react";
import { useNavigate } from "react-router-dom";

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

import { changePassword } from "../service/authService";

export default function ChangePasswordPage() {

  const navigate = useNavigate();

  // =========================================================
  // FORM STATE
  // =========================================================

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [saving, setSaving] =
    useState(false);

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
  // CHANGE PASSWORD
  // =========================================================

  const handleChangePassword = async () => {

    // -------------------------------------------------------
    // VALIDATION
    // -------------------------------------------------------

    if (!currentPassword.trim()) {

      showMessage(
        "Please enter your current password.",
        "error"
      );

      return;
    }

    if (!newPassword.trim()) {

      showMessage(
        "Please enter your new password.",
        "error"
      );

      return;
    }

    if (!confirmPassword.trim()) {

      showMessage(
        "Please confirm your new password.",
        "error"
      );

      return;
    }

    if (newPassword !== confirmPassword) {

      showMessage(
        "New password and confirm password do not match.",
        "error"
      );

      return;
    }

    if (newPassword.length < 6) {

      showMessage(
        "New password must be at least 6 characters.",
        "error"
      );

      return;
    }

    if (currentPassword === newPassword) {

      showMessage(
        "New password must be different from current password.",
        "error"
      );

      return;
    }

    // -------------------------------------------------------
    // API CALL
    // -------------------------------------------------------

    try {

      setSaving(true);

      const response = await changePassword({
        currentPassword,
        newPassword
      });

      console.log(
        "CHANGE PASSWORD RESPONSE:",
        response
      );

      /*
       * Important:
       *
       * Backend might return HTTP 200 with:
       *
       * {
       *   success: false,
       *   message: "Current password is incorrect"
       * }
       *
       * So explicitly check success.
       */

      if (response?.success === false) {

        showMessage(
          response.message ||
          "Unable to change password.",
          "error"
        );

        return;
      }

      showMessage(
        response?.message ||
        "Password changed successfully.",
        "success"
      );

    } catch (error) {

      console.error(
        "Change password failed:",
        error
      );

      const responseData =
        error?.response?.data;

      let errorMessage =
        "Failed to change password.";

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

      setSaving(false);

    }
  };

  // =========================================================
  // AFTER SUCCESS
  // =========================================================

  const handleSuccessClose = () => {

    handleCloseMessage();

    /*
     * Clear authentication after password change.
     *
     * This forces the user to login again using
     * the new password.
     */

    localStorage.removeItem("token");
    localStorage.removeItem("jwt");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("role");

    localStorage.removeItem("username");

    navigate("/login");

  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <Container
      maxWidth="sm"
      sx={{ mt: 6 }}
    >

      <Paper sx={{ p: 4 }}>

        <Typography
          variant="h4"
          sx={{ mb: 3 }}
        >
          Change Password
        </Typography>

        {/* =================================================
            CURRENT PASSWORD
            ================================================= */}

        <TextField
          fullWidth
          type="password"
          label="Current Password"
          value={currentPassword}
          onChange={(e) =>
            setCurrentPassword(e.target.value)
          }
          margin="normal"
          disabled={saving}
        />

        {/* =================================================
            NEW PASSWORD
            ================================================= */}

        <TextField
          fullWidth
          type="password"
          label="New Password"
          value={newPassword}
          onChange={(e) =>
            setNewPassword(e.target.value)
          }
          margin="normal"
          disabled={saving}
        />

        {/* =================================================
            CONFIRM PASSWORD
            ================================================= */}

        <TextField
          fullWidth
          type="password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
          margin="normal"
          disabled={saving}
        />

        {/* =================================================
            BUTTONS
            ================================================= */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
            mt: 3
          }}
        >

          <Button
            variant="outlined"
            onClick={() =>
              navigate(-1)
            }
            disabled={saving}
          >
            Back
          </Button>

          <Button
            variant="contained"
            onClick={handleChangePassword}
            disabled={saving}
          >
            {saving
              ? "Changing..."
              : "Change Password"}
          </Button>

        </Box>

      </Paper>

      {/* =====================================================
          MESSAGE DIALOG
          ===================================================== */}

      <Dialog
        open={messageDialogOpen}
        onClose={
          messageType === "success"
            ? handleSuccessClose
            : handleCloseMessage
        }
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
            onClick={
              messageType === "success"
                ? handleSuccessClose
                : handleCloseMessage
            }
          >
            OK
          </Button>

        </DialogActions>

      </Dialog>

    </Container>
  );
}