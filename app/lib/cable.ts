import { createConsumer } from "@rails/actioncable";
import { getToken } from "~/lib/auth";

let consumer: ReturnType<typeof createConsumer> | null = null;

export function getCable() {
  if (!consumer) {
    consumer = createConsumer(
      `${import.meta.env.VITE_CABLE_URL}?token=${getToken()}`
    );
  }
  return consumer;
}

export function resetCable() {
  consumer?.disconnect();
  consumer = null;
}
