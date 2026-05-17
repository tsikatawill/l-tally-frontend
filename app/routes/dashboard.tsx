import { Link, useNavigate } from "react-router";
import useSWR from "swr";
import AuthGuard from "~/components/AuthGuard";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Skeleton } from "~/components/ui/skeleton";
import { Separator } from "~/components/ui/separator";
import { getUser, signOut } from "~/lib/auth";

interface Room {
  id: number;
  name: string;
  invite_code: string;
  status: "waiting" | "active";
  created_by: number;
  members: Array<{ id: number; name: string; avatar_url: string | null }>;
}

export default function Dashboard() {
  return <AuthGuard><DashboardContent /></AuthGuard>;
}

function DashboardContent() {
  const navigate = useNavigate();
  const user = getUser();
  const { data: rooms, isLoading } = useSWR<Room[]>("/api/v1/rooms");

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-5xl font-black uppercase text-primary">L-TALLY</h1>
        <div className="flex items-center gap-3">
          <span className="font-black uppercase text-xs hidden sm:block text-muted-foreground">
            {user?.name}
          </span>
          <Button variant="brutal-ghost" size="sm" onClick={() => { signOut(); navigate("/"); }}>
            Sign Out
          </Button>
        </div>
      </div>

      <Separator className="mb-6 border-[2px] border-foreground" />

      <div className="mb-8">
        <Button variant="brutal" size="lg" asChild>
          <Link to="/rooms/new">+ New Room</Link>
        </Button>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-4 max-w-2xl">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-24 w-full border-[3px] border-border" />
          ))}
        </div>
      )}

      {!isLoading && rooms?.length === 0 && (
        <Card className="border-[3px] border-black shadow-brutal bg-secondary max-w-md">
          <CardHeader>
            <CardTitle className="text-black uppercase font-black">No rooms yet.</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-black font-bold uppercase text-sm">
              Create one and invite your opponent.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-4 max-w-2xl">
        {rooms?.map((room) => (
          <Link key={room.id} to={`/rooms/${room.invite_code}`}>
            <Card className="border-[3px] border-black shadow-brutal bg-foreground text-background hover:bg-secondary hover:text-black transition-colors cursor-pointer">
              <CardContent className="flex justify-between items-center p-6">
                <div>
                  <p className="text-2xl font-black uppercase">{room.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={room.status === "active" ? "default" : "secondary"}
                      className="border-[2px] border-black font-black uppercase text-xs"
                    >
                      {room.status === "active" ? "In play" : "Waiting"}
                    </Badge>
                    <span className="font-bold uppercase text-xs opacity-60">{room.invite_code}</span>
                  </div>
                </div>
                <span className="text-4xl font-black">→</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
