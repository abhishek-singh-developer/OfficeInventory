import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Navbar() {

  const navigate = useNavigate();

  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = () => {

    localStorage.clear();

    navigate("/login");
  };

  // =========================================================
  // CHANGE PASSWORD
  // =========================================================

  const handleChangePassword = () => {

    navigate("/change-password");
  };

  return (
    <AppBar position="static">

      <Toolbar>

        {/* Application Name */}

        <Typography
          sx={{
            flexGrow: 1
          }}
        >
          Office Inventory
        </Typography>

        {/* Change Password */}

        <Button
          color="inherit"
          onClick={handleChangePassword}
          sx={{ mr: 1 }}
        >
          Change Password
        </Button>

        {/* Logout */}

        <Button
          color="inherit"
          onClick={logout}
        >
          Logout
        </Button>

      </Toolbar>

    </AppBar>
  );
}