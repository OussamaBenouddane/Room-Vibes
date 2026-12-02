// Single source of truth for the backend URL.
// Override locally with VITE_API_URL=http://localhost:3000 in .env.development
const stripSlash = (url: string) => url.replace(/\/+$/, "");

export const API_URL: string = stripSlash(
  import.meta.env.VITE_API_URL ?? "https://room-vibes.onrender.com",
);

// Same server unless you run the socket server separately.
export const SOCKET_URL: string = stripSlash(
  import.meta.env.VITE_SOCKET_URL ?? API_URL,
);