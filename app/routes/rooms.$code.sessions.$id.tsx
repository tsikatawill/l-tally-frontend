import { useParams, Link } from "react-router";
import useSWR from "swr";
import AuthGuard from "~/components/AuthGuard";
import TallyDisplay from "~/components/TallyDisplay";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";

interface PlayerStat { user_id: number; name: string; avatar_url: string | null; wins: number; }
interface SessionStats {
  session_id: number; status: string; game_limit: number | null;
  started_at: string | null; ended_at: string | null;
  duration_seconds: number | null; total_games: number; players: PlayerStat[];
}

export default function SessionDetail() {
  return <AuthGuard><SessionDetailContent /></AuthGuard>;
}

function SessionDetailContent() {
  const { code, id } = useParams<{ code: string; id: string }>();
  const { data: room } = useSWR(`/api/v1/rooms/${code}`);
  const { data: stats } = useSWR<SessionStats>(
    room ? `/api/v1/rooms/${room.id}/sessions/${id}/stats` : null
  );

  if (!stats) {
    return (
      <div className="min-h-screen bg-background p-6 flex flex-col gap-4">
        <Skeleton className="h-12 w-64 border-[3px] border-border" />
        <Skeleton className="h-48 w-full max-w-2xl border-[3px] border-border" />
      </div>
    );
  }

  const winner = stats.players.reduce((a, b) => (a.wins >= b.wins ? a : b), stats.players[0]);

  const formatDuration = (s: number | null) => {
    if (!s) return "—";
    return `${Math.floor(s / 60)}m ${s % 60}s`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <Button variant="brutal-ghost" size="sm" asChild className="mb-6">
        <Link to={`/rooms/${code}/history`}>← History</Link>
      </Button>

      <h1 className="text-5xl font-black uppercase text-primary mb-2">Session Results</h1>
      <div className="flex gap-2 mb-8 flex-wrap">
        <Badge variant="outline" className="border-[2px] border-foreground font-black uppercase">
          {stats.total_games} games
        </Badge>
        <Badge variant="outline" className="border-[2px] border-foreground font-black uppercase">
          {formatDuration(stats.duration_seconds)}
        </Badge>
        {stats.game_limit && (
          <Badge variant="outline" className="border-[2px] border-foreground font-black uppercase">
            Best of {stats.game_limit}
          </Badge>
        )}
      </div>

      {stats.total_games > 0 && (
        <Card className="border-[3px] border-black shadow-brutal bg-secondary text-black max-w-md mb-8">
          <CardHeader>
            <CardTitle className="font-black uppercase text-sm">Winner</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black uppercase">{winner.name}</p>
            <p className="font-bold uppercase">{winner.wins} wins</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 max-w-2xl">
        {stats.players.map((player, i) => (
          <Card
            key={player.user_id}
            className="border-[3px] border-black shadow-brutal"
            style={{ background: i === 0 ? "#FF2D78" : "#fff", color: i === 0 ? "#FFE500" : "#000" }}
          >
            <CardHeader className="pb-2">
              <CardTitle className="font-black uppercase text-sm">{player.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <TallyDisplay wins={player.wins} pendingWins={0} color={i === 0 ? "yellow" : "black"} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
