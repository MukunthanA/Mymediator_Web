import { Outlet } from "react-router-dom";
import { Header, Footer, AppFooter, FloatingChatWidget } from "@/components";

const MasterLayout = () => {
  return (
    <>
      <Header />
     
        <Outlet />

        {/* Mobile App Download Section */}
        <AppFooter />
     
      <Footer />
      <FloatingChatWidget />
    </>
  );
};

export default MasterLayout;
