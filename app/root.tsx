import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { SWRConfig } from "swr";
import { Toaster } from "~/components/ui/sonner";
import { swrConfig } from "~/lib/swr";
import "./app.css";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>L-TALLY</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Toaster position="top-center" richColors />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <SWRConfig value={swrConfig}>
      <Outlet />
    </SWRConfig>
  );
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const message = isRouteErrorResponse(error)
    ? error.data
    : error instanceof Error
    ? error.message
    : "Unknown error";
  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-8">
      <div className="border-[3px] border-black shadow-brutal bg-secondary p-8 max-w-md w-full">
        <h1 className="text-4xl font-black text-black uppercase mb-4">Error</h1>
        <p className="text-black font-bold">{message}</p>
      </div>
    </div>
  );
}
