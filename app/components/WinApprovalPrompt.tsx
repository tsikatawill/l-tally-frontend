import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import api from "~/lib/axios";
import { mutate } from "swr";

interface Win { id: number; logged_by: number; status: string; }

interface Props {
  roomId: number;
  roomCode: string;
  sessionId: number;
  pendingWin: Win;
  currentUserId: number;
  opponentName: string;
  onApproved: () => void;
}

export default function WinApprovalPrompt({
  roomId, roomCode, sessionId, pendingWin, currentUserId, opponentName, onApproved,
}: Props) {
  const isMyWin = pendingWin.logged_by === currentUserId;

  const resolve = async (action: "approve" | "reject") => {
    await api.patch(
      `/api/v1/rooms/${roomId}/game_sessions/${sessionId}/wins/${pendingWin.id}/${action}`
    );
    mutate(`/api/v1/rooms/${roomId}/game_sessions`);
    if (action === "approve") onApproved();
  };

  if (isMyWin) {
    return (
      <Card className="border-[3px] border-black shadow-brutal bg-secondary text-black">
        <CardContent className="p-4">
          <p className="font-black uppercase text-lg animate-pulse">
            Waiting for {opponentName} to approve your win…
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[3px] border-black shadow-brutal bg-primary text-primary-foreground">
      <CardContent className="p-6 flex flex-col gap-4">
        <p className="font-black uppercase text-2xl">{opponentName} claims a win!</p>
        <div className="flex gap-3">
          <Button
            variant="brutal-secondary"
            size="lg"
            className="flex-1"
            onClick={() => resolve("approve")}
          >
            ✓ Approve
          </Button>
          <Button
            variant="brutal-ghost"
            size="lg"
            className="flex-1"
            onClick={() => resolve("reject")}
          >
            ✗ Reject
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
