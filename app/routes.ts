import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("rooms/new", "routes/rooms.new.tsx"),
  route("rooms/:code", "routes/rooms.$code.tsx"),
  route("rooms/:code/sessions/:id", "routes/rooms.$code.sessions.$id.tsx"),
  route("rooms/:code/history", "routes/rooms.$code.history.tsx"),
] satisfies RouteConfig;
