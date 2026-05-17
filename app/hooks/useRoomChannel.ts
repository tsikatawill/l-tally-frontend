import { useEffect, useRef } from "react";
import { mutate } from "swr";
import { getCable } from "~/lib/cable";

export interface RoomEvent {
  event: string;
  data?: unknown;
  room?: unknown;
}

export function useRoomChannel(
  roomId: string | undefined,
  onEvent: (e: RoomEvent) => void
) {
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    if (!roomId) return;
    const sub = getCable().subscriptions.create(
      { channel: "RoomChannel", room_id: roomId },
      {
        received(data: RoomEvent) {
          handlerRef.current(data);
          mutate(`/api/v1/rooms/${roomId}`);
        },
      }
    );
    return () => sub.unsubscribe();
  }, [roomId]);
}
