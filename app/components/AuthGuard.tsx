import { useEffect } from "react";
import { useNavigate } from "react-router";
import { getToken } from "~/lib/auth";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!getToken()) navigate("/", { replace: true });
  }, [navigate]);
  if (!getToken()) return null;
  return <>{children}</>;
}
