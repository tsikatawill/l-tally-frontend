import { Link, useParams } from "react-router";
import useSWR from "swr";
import AuthGuard from "~/components/AuthGuard";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import WinRateLineChart from "~/components/charts/WinRateLineChart";
import SessionBarChart from "~/components/charts/SessionBarChart";

interface PlayerBreakdown { user_id: number; name: string; wins: number; }
interface SessionEntry {
  session_id: number; started_at: string; ended_at: string;
  game_limit: number | null; players: PlayerBreakdown[];
}
interface Total { user_id: number; name: string; total_wins: number; sessions_won: number; }
interface RoomHistory { room_id: number; sessions: SessionEntry[]; totals: Total[]; }

const PLAYER_COLORS = ["#FF2D78", "#FFE500"];

export default function RoomHistory() {
  return <AuthGuard><RoomHistoryContent /></AuthGuard>;
}

function RoomHistoryContent() {
  const { code } = useParams<{ code: string }>();
  const { data: room } = useSWR(`/api/v1/rooms/${code}`);
  const { data: history } = useSWR<RoomHistory>(room ? `/api/v1/rooms/${room.id}/history` : null);

  if (!history) {
    return (
      <div className="min-h-screen bg-background p-6 flex flex-col gap-4">
        <Skeleton className="h-12 w-48 border-[3px] border-border" />
        <Skeleton className="h-32 w-full max-w-lg border-[3px] border-border" />
        <Skeleton className="h-56 w-full max-w-2xl border-[3px] border-border" />
      </div>
    );
  }

  const players = history.totals.map((t, i) => ({
    name: t.name,
    color: PLAYER_COLORS[i] ?? "#fff",
  }));

  const winRateData = history.sessions.map((s, i) => {
    const total = s.players.reduce((acc, p) => acc + p.wins, 0);
    const point: Record<string, number> = { session: i + 1 };
    s.players.forEach((p) => { point[p.name] = total > 0 ? Math.round((p.wins / total) * 100) : 0; });
    return point;
  });

  const barData = history.sessions.map((s, i) => {
    const point: Record<string, number> = { session: i + 1 };
    s.players.forEach((p) => { point[p.name] = p.wins; });
    return point;
  });

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <Button variant="brutal-ghost" size="sm" asChild className="mb-6">
        <Link to={`/rooms/${code}`}>← Room</Link>
      </Button>

      <h1 className="text-5xl font-black uppercase text-primary mb-8">History</h1>

      <div className="grid grid-cols-2 gap-4 mb-10 max-w-lg">
        {history.totals.map((t, i) => (
          <Card
            key={t.user_id}
            className="border-[3px] border-black shadow-brutal"
            style={{ background: PLAYER_COLORS[i] ?? "#fff" }}
          >
            <CardHeader className="pb-1">
              <CardTitle className="font-black uppercase text-sm text-black">{t.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-5xl font-black text-black">{t.total_wins}</p>
              <p className="font-bold uppercase text-xs text-black opacity-70">
                {t.sessions_won} sessions won
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {history.sessions.length === 0 && (
        <Card className="border-[3px] border-black shadow-brutal bg-secondary text-black max-w-md">
          <CardContent className="p-6">
            <p className="font-black uppercase">No completed sessions yet.</p>
          </CardContent>
        </Card>
      )}

      {history.sessions.length > 0 && (
        <>
          <Card className="border-[3px] border-black shadow-brutal bg-muted mb-6 max-w-2xl">
            <CardHeader>
              <CardTitle className="font-black uppercase text-sm">Win Rate per Session</CardTitle>
            </CardHeader>
            <CardContent>
              <WinRateLineChart data={winRateData} players={players} />
            </CardContent>
          </Card>

          <Card className="border-[3px] border-black shadow-brutal bg-muted mb-8 max-w-2xl">
            <CardHeader>
              <CardTitle className="font-black uppercase text-sm">Wins per Session</CardTitle>
            </CardHeader>
            <CardContent>
              <SessionBarChart data={barData} players={players} />
            </CardContent>
          </Card>

          <h2 className="font-black uppercase text-xl mb-4">Sessions</h2>
          <div className="flex flex-col gap-3 max-w-2xl">
            {history.sessions.map((s, i) => (
              <Link key={s.session_id} to={`/rooms/${code}/sessions/${s.session_id}`}>
                <Card className="border-[3px] border-black shadow-brutal bg-foreground text-background hover:bg-secondary hover:text-black transition-colors cursor-pointer">
                  <CardContent className="flex justify-between items-center p-4">
                    <div>
                      <p className="font-black uppercase">Session {i + 1}</p>
                      <p className="font-bold uppercase text-xs opacity-60">
                        {s.players.map((p) => `${p.name}: ${p.wins}`).join(" · ")}
                        {s.game_limit ? ` · Best of ${s.game_limit}` : ""}
                      </p>
                    </div>
                    <span className="font-black text-2xl">→</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
