import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import AppRoutes from "./routes/AppRoutes";
import "./App.css";
import { generateToken , listenToMessages } from "./notifications/firebase";
import { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import WhatsAppWidget from "./FloatingWhatsApp";
import PopupAdModal from "./components/common/PopupAdModal";
function App() {
useEffect(()=>{

  generateToken();
  listenToMessages(); // foreground notifications
 
},[]);
  return (
    <>
     <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
      />
      <WhatsAppWidget />
      <BrowserRouter
      // basename={import.meta.env.REACT_APP_BASENAME || "/mymediator"}
      >
        <PopupAdModal />
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
