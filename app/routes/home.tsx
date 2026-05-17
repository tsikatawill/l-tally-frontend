import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import GoogleSignInButton from "~/components/GoogleSignInButton";
import { getToken } from "~/lib/auth";

export default function Home() {
  const navigate = useNavigate();
  useEffect(() => {
    if (getToken()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-8 gap-10">
      <div className="text-center">
        <h1
          className="text-8xl md:text-[11rem] font-black text-secondary uppercase leading-none"
          style={{ textShadow: "10px 10px 0 black" }}
        >
          L<br />TALLY
        </h1>
        <p className="text-xl font-black text-black uppercase mt-4 tracking-widest">
          Track your Ls. Celebrate your Ws.
        </p>
      </div>

      <Card className="border-[3px] border-black shadow-brutal bg-secondary w-full max-w-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-black uppercase font-black text-lg">Sign in to play</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <GoogleSignInButton onSuccess={() => navigate("/dashboard")} />
        </CardContent>
      </Card>
    </div>
  );
}
