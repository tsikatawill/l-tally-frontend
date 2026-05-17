import { useState } from "react";
import { mutate } from "swr";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import api from "~/lib/axios";

interface GameSession {
  id: number;
  status: string;
  game_limit: number | null;
  end_requested_by: number | null;
}

interface Props {
  roomId: number;
  roomCode: string;
  session: GameSession | null;
  currentUserId: number;
  onTransition: (msg: string, bg: string, text: string) => void;
}

export default function SessionControls({ roomId, roomCode, session, currentUserId, onTransition }: Props) {
  const [gameLimit, setGameLimit] = useState("");
  const [busy, setBusy] = useState(false);
  const revalidate = () => mutate(`/api/v1/rooms/${roomId}/game_sessions`);

  const call = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    revalidate();
    setBusy(false);
  };

  if (!session) {
    return (
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <Input
          type="number"
          min="1"
          placeholder="Game limit (optional)"
          value={gameLimit}
          onChange={(e) => setGameLimit(e.target.value)}
          className="border-[3px] border-black font-black shadow-brutal-sm w-44"
        />
        <Button
          variant="brutal"
          disabled={busy}
          onClick={() => call(() =>
            api.post(`/api/v1/rooms/${roomId}/game_sessions`, {
              game_limit: gameLimit.trim() ? parseInt(gameLimit) : undefined,
            })
          )}
        >
          {busy ? "Starting…" : "Start Session"}
        </Button>
      </div>
    );
  }

  if (session.status === "pending") {
    return (
      <Button
        variant="brutal-secondary"
        disabled={busy}
        onClick={() =>
          call(async () => {
            onTransition("SESSION STARTING", "bg-black", "text-primary");
            await api.patch(`/api/v1/rooms/${roomId}/game_sessions/${session.id}/start`);
          })
        }
      >
        Activate Session
      </Button>
    );
  }

  if (session.status === "active") {
    return (
      <Button
        variant="brutal-ghost"
        disabled={busy}
        onClick={() => call(() =>
          api.patch(`/api/v1/rooms/${roomId}/game_sessions/${session.id}/request_end`)
        )}
      >
        Request End
      </Button>
    );
  }

  if (session.status === "pending_end") {
    const iRequested = session.end_requested_by === currentUserId;
    if (iRequested) {
      return (
        <p className="font-black uppercase text-primary animate-pulse">
          Waiting for opponent to approve end…
        </p>
      );
    }
    return (
      <div className="flex gap-3">
        <Button
          variant="brutal-secondary"
          disabled={busy}
          onClick={() =>
            call(async () => {
              onTransition("SESSION OVER", "bg-primary", "text-secondary");
              await api.patch(`/api/v1/rooms/${roomId}/game_sessions/${session.id}/approve_end`);
            })
          }
        >
          Approve End
        </Button>
        <Button
          variant="brutal-ghost"
          disabled={busy}
          onClick={() => call(() =>
            api.patch(`/api/v1/rooms/${roomId}/game_sessions/${session.id}/reject_end`)
          )}
        >
          Reject End
        </Button>
      </div>
    );
  }

  return null;
}
