import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Home, BookOpen, Calendar, MapPin } from "lucide-react";

const BottomNavigation = () => {
  const location = useLocation();

  const navItems = [
    { name: "Ana Səhifə", icon: Home, path: "/" },
    { name: "Menyu", icon: BookOpen, path: "/menu" },
    { name: "Rezervasiya", icon: Calendar, path: "/reservations" },
    { name: "Filiallar", icon: MapPin, path: "/branches" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 shadow-lg z-50 md:hidden">
      <div className="flex justify-around h-16 items-center">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center text-xs font-medium transition-colors w-1/4",
              location.pathname === item.path
                ? "text-orange-400"
                : "text-gray-300 hover:text-white"
            )}
          >
            <item.icon className="h-5 w-5 mb-1" />
            <span className="text-center">{item.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavigation;