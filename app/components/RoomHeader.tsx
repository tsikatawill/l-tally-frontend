import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "~/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Mail, Copy, Check, MessageCircle } from "lucide-react";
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
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const inviteUrl = typeof window !== "undefined"
    ? `${window.location.origin}/rooms/${inviteCode}`
    : `/rooms/${inviteCode}`;

  const message = `You are invited to room "${inviteCode}" for a game. Join if you dare. ${inviteUrl}`;

  const handleWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Join my L-Tally room — ${inviteCode}`);
    const body = encodeURIComponent(message);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteUrl);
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
        <Button variant="brutal-secondary" size="sm" onClick={() => setShareOpen(true)}>
          Share Link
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

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="border-[3px] border-black shadow-brutal bg-background text-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-black uppercase text-xl">Share Room</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-3 pt-2">
            <button
              onClick={handleWhatsApp}
              className="flex items-center gap-4 border-[3px] border-black p-4 font-black uppercase text-sm shadow-[4px_4px_0_0_black] hover:shadow-[2px_2px_0_0_black] hover:translate-x-0.5 hover:translate-y-0.5 transition-[transform,box-shadow] duration-75 bg-[#25D366] text-white text-left"
            >
              <MessageCircle className="size-5 shrink-0" />
              WhatsApp
            </button>

            <button
              onClick={handleEmail}
              className="flex items-center gap-4 border-[3px] border-black p-4 font-black uppercase text-sm shadow-[4px_4px_0_0_black] hover:shadow-[2px_2px_0_0_black] hover:translate-x-0.5 hover:translate-y-0.5 transition-[transform,box-shadow] duration-75 bg-foreground text-background text-left"
            >
              <Mail className="size-5 shrink-0" />
              Email
            </button>

            <button
              onClick={handleCopy}
              className="flex items-center gap-4 border-[3px] border-black p-4 font-black uppercase text-sm shadow-[4px_4px_0_0_black] hover:shadow-[2px_2px_0_0_black] hover:translate-x-0.5 hover:translate-y-0.5 transition-[transform,box-shadow] duration-75 bg-secondary text-secondary-foreground text-left"
            >
              {copied ? <Check className="size-5 shrink-0" /> : <Copy className="size-5 shrink-0" />}
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
