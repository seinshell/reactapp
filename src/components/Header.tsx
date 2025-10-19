import React from 'react';
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Home, BookOpen, Calendar, MapPin } from "lucide-react";

const navItems = [
  { name: "Home", icon: Home, path: "/" },
  { name: "Menu", icon: BookOpen, path: "/menu" },
  { name: "Reservations", icon: Calendar, path: "/reservations" },
  { name: "Branches", icon: MapPin, path: "/branches" },
];

const Header = () => {
  const location = useLocation();

  return (
    <nav className="hidden md:flex justify-between items-center py-4 px-8 bg-card border-b border-border shadow-lg">
      <div className="flex items-center space-x-4">
        <Link to="/" className="text-2xl font-bold text-primary hover:text-primary/90">
          Caribbean
        </Link>
        <div className="flex space-x-4 ml-8">
          {navItems.map((item) => (
            <Button
              key={item.name}
              asChild
              variant="ghost"
            >
              <Link
                to={item.path}
                className={cn(
                  "flex items-center text-base font-medium transition-colors",
                  location.pathname === item.path
                    ? "text-primary hover:text-primary/90"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5 mr-2" />
                <span>{item.name}</span>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Header;