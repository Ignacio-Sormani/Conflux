"use client";

import { logout } from "@/lib/actions";
import { Button } from "@/components/ui/button";

const LogoutButton = () => {
  const handleLogout = async () => {
    await logout();
    //! Add redirection
  };

  return (
    <Button onClick={handleLogout} variant="outline">
      Cerrar Sesión
    </Button>
  );
};

export default LogoutButton;
