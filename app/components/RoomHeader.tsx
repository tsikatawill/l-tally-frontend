import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import api from "~/lib/axios";
import { mutate } from "swr";

interface Props {
  roomId: number;
  roomName: string;
  inviteCode: string;
  isCreator: boolean;
  hasOpponent: boolean;
}

export default function RoomHeader({ roomId, roomName, inviteCode, isCreator, hasOpponent }: Props) {
  const [copied, setCopied] = useState(false);

  const copyInvite = () => {
    navigator.clipboard.writeText(`${window.location.origin}/rooms/${inviteCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const kickOpponent = async () => {
    await api.delete(`/api/v1/rooms/${roomId}/kick`);
    mutate(`/api/v1/rooms/${inviteCode}`);
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-[3px] border-foreground pb-4 mb-6">
      <div className="flex items-center gap-3">
        <h1 className="text-4xl font-black uppercase text-primary">{roomName}</h1>
        <Badge variant="outline" className="border-[2px] border-foreground font-black uppercase text-xs">
          {inviteCode}
        </Badge>
      </div>
      <div className="flex gap-3 flex-wrap">
        <Button variant="brutal-secondary" size="sm" onClick={copyInvite}>
          {copied ? "✓ Copied!" : "Share Link"}
        </Button>

        {isCreator && hasOpponent && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="brutal-ghost" size="sm">Kick Opponent</Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-[3px] border-black shadow-brutal bg-background">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-black uppercase">Remove opponent?</AlertDialogTitle>
                <AlertDialogDescription className="font-bold uppercase text-sm">
                  They will be removed from the room. The invite code stays valid.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-[3px] border-black font-black uppercase">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={kickOpponent}
                  className="border-[3px] border-black bg-primary text-primary-foreground font-black uppercase shadow-brutal-sm"
                >
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
