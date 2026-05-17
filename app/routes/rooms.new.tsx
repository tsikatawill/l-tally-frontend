import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { mutate } from "swr";
import { toast } from "sonner";
import AuthGuard from "~/components/AuthGuard";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import api from "~/lib/axios";

export default function NewRoom() {
  return <AuthGuard><NewRoomContent /></AuthGuard>;
}

function NewRoomContent() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/rooms", { name: name.trim() });
      mutate("/api/v1/rooms");
      navigate(`/rooms/${data.invite_code}`);
    } catch {
      toast.error("Failed to create room. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <Button variant="brutal-ghost" size="sm" asChild className="mb-8">
          <Link to="/dashboard">← Back</Link>
        </Button>

        <h1
          className="text-6xl font-black uppercase text-black mb-8"
          style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.15)" }}
        >
          New Room
        </h1>

        <Card className="border-[3px] border-black shadow-brutal bg-background text-foreground">
          <CardHeader>
            <CardTitle className="uppercase font-black">Room details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-black uppercase text-xs">
                  Room Name
                </Label>
                <Input
                  id="name"
                  placeholder="WEEKEND DOMINATION"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  className="border-[3px] border-black font-black uppercase placeholder:opacity-40 shadow-brutal-sm"
                />
              </div>
              <Button
                type="submit"
                variant="brutal"
                size="lg"
                disabled={loading || !name.trim()}
                className="w-full"
              >
                {loading ? "Creating..." : "Create Room"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
