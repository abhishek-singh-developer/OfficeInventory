import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import OrderPage from "./pages/OrderPage";
import CreateOrderPage from "./pages/CreateOrderPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import EditOrderPage from "./pages/EditOrderPage";
import PurchaserOrderPage from "./pages/PurchaseOrderPage";
import PurchaserOrderDetailsPage from "./pages/PurchaseOrderDetailPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/orders"
          element={<OrderPage />}
        />

        <Route
    path="/orders/new"
    element={<CreateOrderPage />}
    
/>

<Route
  path="/orders/:id"
  element={<OrderDetailsPage />}
/>

<Route
  path="/orders/:id/edit"
  element={<EditOrderPage />}
/>
<Route
  path="/purchaser/orders"
  element={<PurchaserOrderPage />}
/>

<Route
          path="/purchaser/orders/:id"
          element={<PurchaserOrderDetailsPage />}
        />
         <Route
  path="/change-password"
  element={<ChangePasswordPage />}
/>
      </Routes>

     

    </BrowserRouter>
  );
}

export default App;