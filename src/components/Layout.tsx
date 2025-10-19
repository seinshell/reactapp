import { Outlet } from "react-router-dom";
import BottomNavigation from "./BottomNavigation";
import Header from "./Header";
import { MadeWithDyad } from "./made-with-dyad";
import { useIsMobile } from "@/hooks/use-mobile";

const Layout = () => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col min-h-screen">
      {!isMobile && <Header />}
      <main className="flex-grow">
        <Outlet />
      </main>
      {isMobile && <BottomNavigation />}
      <MadeWithDyad />
    </div>
  );
};

export default Layout;