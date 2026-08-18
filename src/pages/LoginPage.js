import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Container,
  TextField,
  Button,
  Paper,
  Typography
} from "@mui/material";

import { login as loginApi } from "../service/authService";
import { useAuth } from "../context/authContext";

export default function LoginPage() {

  const navigate = useNavigate();

  const { login: saveLogin } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const login = async () => {

    try {

      setError("");

      const response = await loginApi({
        username,
        password
      });

      console.log(
        "LOGIN RESPONSE:",
        response
      );

      /*
       * Get role from login response
       *
       * Example:
       *
       * {
       *   token: "...",
       *   username: "purchaser",
       *   role: "PURCHASER"
       * }
       */

      const role = response?.role
        ?.replace("ROLE_", "")
        .trim()
        .toUpperCase();

      console.log(
        "LOGGED IN ROLE:",
        role
      );

      /*
       * Save authentication information
       */

      saveLogin(
        response.token,
        response.username,
        role
      );

      /*
       * Role based redirect
       */

      if (role === "PURCHASER") {

        console.log(
          "Redirecting to Purchaser page"
        );

        navigate("/purchaser/orders");

      } else {

        console.log(
          "Redirecting to Orders page"
        );

        navigate("/orders");

      }

    } catch (error) {

      console.error(
        "Login failed:",
        error
      );

      setError(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Invalid username or password"
      );

    }
  };

  return (
    <Container maxWidth="sm">

      <Paper
        sx={{
          p: 4,
          mt: 10
        }}
      >

        <Typography
          variant="h5"
          mb={3}
        >
          Office Inventory Login
        </Typography>

        <TextField
          fullWidth
          label="Username"
          margin="normal"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
        />

        <TextField
          fullWidth
          type="password"
          label="Password"
          margin="normal"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        {error && (

          <Typography
            color="error"
            sx={{ mt: 1 }}
          >
            {error}
          </Typography>

        )}

        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 2 }}
          onClick={login}
        >
          Login
        </Button>

      </Paper>

    </Container>
  );
}