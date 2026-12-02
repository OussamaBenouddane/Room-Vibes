import { io } from "socket.io-client";
import { SOCKET_URL } from "../utils/config";

export const socket = io(SOCKET_URL, {
  autoConnect: false, // don't connect until you call socket.connect()
  withCredentials: true,
});