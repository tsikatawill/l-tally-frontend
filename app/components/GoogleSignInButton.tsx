import { useEffect, useRef } from "react";
import api from "~/lib/axios";
import { setToken, setUser } from "~/lib/auth";

interface Props { onSuccess: () => void; }

declare global {
  interface Window {
    google?: {
      accounts: { id: { initialize(c: object): void; renderButton(el: HTMLElement, o: object): void } };
    };
  }
}

export default function GoogleSignInButton({ onSuccess }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      if (!window.google || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: async ({ credential }: { credential: string }) => {
          const { data } = await api.post("/api/v1/auth/google", { credential });
          setToken(data.token);
          setUser(data.user);
          onSuccess();
        },
      });
      window.google.accounts.id.renderButton(ref.current!, {
        theme: "outline", size: "large", width: 280,
      });
    };
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, [onSuccess]);

  return <div ref={ref} />;
}
