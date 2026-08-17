import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store, persistor } from "./store/index.js";
import { PersistGate } from "redux-persist/integration/react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { injectStore } from "./utils/axios.js";

// console.log("ClientID ", import.meta.env.VITE_GOOGLE_CLIENT_ID);

injectStore(store);

createRoot(document.getElementById("root")).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <BrowserRouter>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <App />
        </PersistGate>
      </Provider>
    </BrowserRouter>
  </GoogleOAuthProvider>,
);

// import React from "react";
// import ReactDOM from "react-dom/client";
// import { GoogleOAuthProvider } from "@react-oauth/google";
// import App from "./App";

// ReactDOM.createRoot(document.getElementById("root")).render(
//   <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
//     <App />
//   </GoogleOAuthProvider>,
// );
