import { useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import useSWR, { mutate } from "swr";
import { toast } from "sonner";
import AuthGuard from "~/components/AuthGuard";
import FullScreenTransition from "~/components/FullScreenTransition";
import TallyDisplay from "~/components/TallyDisplay";
import RoomHeader from "~/components/RoomHeader";
import SessionControls from "~/components/SessionControls";
import WinApprovalPrompt from "~/components/WinApprovalPrompt";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Skeleton } from "~/components/ui/skeleton";
import { useRoomChannel } from "~/hooks/useRoomChannel";
import { getUser } from "~/lib/auth";
import api from "~/lib/axios";

interface Member { id: number; name: string; avatar_url: string | null; }
interface Win    { id: number; logged_by: number; status: string; }
interface GameSession { id: number; status: string; game_limit: number | null; end_requested_by: number | null; wins: Win[]; }
interface Room   { id: number; name: string; invite_code: string; status: string; created_by: number; members: Member[]; }

export default function RoomPage() {
  return <AuthGuard><RoomContent /></AuthGuard>;
}

function RoomContent() {
  const { code } = useParams<{ code: string }>();
  const user = getUser()!;
  const [transition, setTransition] = useState<{ msg: string; bg: string; text: string } | null>(null);
  const [joining, setJoining] = useState(false);

  const { data: room } = useSWR<Room>(code ? `/api/v1/rooms/${code}` : null);
  const { data: sessions } = useSWR<GameSession[]>(
    room ? `/api/v1/rooms/${room.id}/game_sessions` : null
  );

  const currentSession = sessions?.find(
    (s) => ["pending", "active", "pending_end"].includes(s.status)
  ) ?? null;

  const pendingWin = currentSession?.wins.find((w) => w.status === "pending") ?? null;

  const handleEvent = useCallback(
    (e: { event: string }) => {
      if (e.event === "win_approved") setTransition({ msg: "APPROVED", bg: "bg-black", text: "text-secondary" });
      if (e.event === "session_completed") setTransition({ msg: "SESSION OVER", bg: "bg-primary", text: "text-secondary" });
      if (room) mutate(`/api/v1/rooms/${room.id}/game_sessions`);
    },
    [room]
  );

  useRoomChannel(room ? String(room.id) : undefined, handleEvent);

  const joinRoom = async () => {
    setJoining(true);
    await new Promise((r) => setTimeout(r, 3000));
    try {
      await api.post(`/api/v1/rooms/${room!.id}/join`, { code });
      mutate(`/api/v1/rooms/${code}`);
    } catch {
      toast.error("Could not join room.");
    }
    setJoining(false);
  };

  const logWin = async () => {
    if (!currentSession || currentSession.status !== "active") return;
    try {
      await api.post(`/api/v1/rooms/${room!.id}/game_sessions/${currentSession.id}/wins`);
      setTransition({ msg: "WIN SUBMITTED", bg: "bg-secondary", text: "text-black" });
      mutate(`/api/v1/rooms/${room!.id}/game_sessions`);
    } catch {
      toast.error("Failed to log win.");
    }
  };

  if (joining) {
    return (
      <FullScreenTransition
        message="JOINING ROOM"
        bgClass="bg-primary"
        textClass="text-secondary"
        duration={3000}
        onComplete={() => {}}
      />
    );
  }

  if (transition) {
    return (
      <FullScreenTransition
        message={transition.msg}
        bgClass={transition.bg}
        textClass={transition.text}
        duration={2000}
        onComplete={() => setTransition(null)}
      />
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-32 w-96 border-[3px] border-border" />
      </div>
    );
  }

  const isMember  = room.members.some((m) => m.id === user.id);
  const isCreator = room.created_by === user.id;
  const opponent  = room.members.find((m) => m.id !== user.id);

  if (!isMember) {
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center gap-8 p-8">
        <h1 className="text-6xl font-black uppercase text-secondary" style={{ textShadow: "6px 6px 0 black" }}>
          {room.name}
        </h1>
        <Button variant="brutal-secondary" size="lg" onClick={joinRoom} className="text-2xl px-12 py-6">
          Join Room
        </Button>
      </div>
    );
  }

  const myWins        = currentSession?.wins.filter((w) => w.logged_by === user.id    && w.status === "approved").length ?? 0;
  const opponentWins  = currentSession?.wins.filter((w) => w.logged_by === opponent?.id && w.status === "approved").length ?? 0;
  const myPending     = currentSession?.wins.filter((w) => w.logged_by === user.id    && w.status === "pending").length ?? 0;
  const oppPending    = currentSession?.wins.filter((w) => w.logged_by === opponent?.id && w.status === "pending").length ?? 0;

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <RoomHeader
        roomId={room.id}
        roomName={room.name}
        inviteCode={room.invite_code}
        isCreator={isCreator}
        hasOpponent={!!opponent}
      />

      {room.status === "waiting" && (
        <Card className="border-[3px] border-black shadow-brutal bg-secondary text-black max-w-md mb-6">
          <CardHeader>
            <CardTitle className="font-black uppercase">Waiting for opponent</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-bold uppercase text-sm">Share code: <strong>{room.invite_code}</strong></p>
          </CardContent>
        </Card>
      )}

      {room.status === "active" && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <Card className="border-[3px] border-black shadow-brutal bg-primary text-primary-foreground">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8 border-[2px] border-primary-foreground">
                    <AvatarImage src={user.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-primary-foreground text-primary font-black text-xs">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-sm font-black uppercase">{user.name} (You)</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <TallyDisplay wins={myWins} pendingWins={myPending} color="yellow" />
              </CardContent>
            </Card>

            <Card className="border-[3px] border-black shadow-brutal bg-foreground text-background">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8 border-[2px] border-background">
                    <AvatarImage src={opponent?.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-background text-foreground font-black text-xs">
                      {(opponent?.name ?? "??").slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-sm font-black uppercase">{opponent?.name ?? "Opponent"}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <TallyDisplay wins={opponentWins} pendingWins={oppPending} color="black" />
              </CardContent>
            </Card>
          </div>

          {pendingWin && opponent && currentSession && (
            <div className="mb-6 max-w-lg">
              <WinApprovalPrompt
                roomId={room.id}
                roomCode={code!}
                sessionId={currentSession.id}
                pendingWin={pendingWin}
                currentUserId={user.id}
                opponentName={opponent.name}
                onApproved={() => setTransition({ msg: "APPROVED", bg: "bg-black", text: "text-secondary" })}
              />
            </div>
          )}

          {currentSession?.status === "active" && !pendingWin && (
            <Button
              variant="brutal"
              size="lg"
              onClick={logWin}
              className="w-full max-w-lg text-4xl py-8 mb-6"
            >
              + I Won
            </Button>
          )}

          <div className="mb-6 max-w-lg">
            <SessionControls
              roomId={room.id}
              roomCode={code!}
              session={currentSession}
              currentUserId={user.id}
              onTransition={(msg, bg, text) => setTransition({ msg, bg, text })}
            />
          </div>

          <Link to={`/rooms/${code}/history`} className="font-black uppercase text-sm underline">
            View History →
          </Link>
        </>
      )}
    </div>
  );
}
