import { io } from "socket.io-client";

export const socket = io(
  `http://localhost:${import.meta.env.VITE_SOCKET_PORT}`,
  {
    autoConnect: false, // don't connect until you call socket.connect()
  },
);
