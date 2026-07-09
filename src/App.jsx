import React from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { FeeDataProvider } from "./context/FeeDataContext";
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FeeDataProvider>
          <AppRoutes />
        </FeeDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
