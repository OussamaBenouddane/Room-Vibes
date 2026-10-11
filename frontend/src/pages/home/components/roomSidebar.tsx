import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getRoomsQueryOptions } from "../../../queryOptions/getRoomsOptions";
import { ChevronRightIcon, ListIcon, PlusIcon, SearchIcon } from "./icons";

interface RoomItem {
  _id: string;
  roomName: string;
}

const TONES = [
  "bg-primary/15 text-primary",
  "bg-secondary/15 text-secondary",
  "bg-accent/15 text-accent",
];

const useRooms = () => {
  const { data, isLoading } = useQuery(getRoomsQueryOptions);
  const rooms = (data?.rooms ?? []) as RoomItem[];
  return { rooms, isLoading };
};

/* ───────────── Desktop sidebar ───────────── */

export const RoomSidebar = ({ onCreateRoom }: { onCreateRoom?: () => void }) => {
  const navigate = useNavigate();
  const { rooms, isLoading } = useRooms();
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? rooms.filter((r) => r.roomName.toLowerCase().includes(query.trim().toLowerCase()))
    : rooms;

  return (
    <aside className="hidden h-screen w-72 shrink-0 flex-col border-r border-base-300/60 bg-base-100/80 backdrop-blur-xl lg:flex">
      <div className="px-5 pb-3 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] opacity-60">
            <ListIcon className="h-4 w-4" />
            Your rooms
          </h2>
          {!isLoading && (
            <span className="rounded-full bg-base-200 px-2 py-0.5 text-xs font-medium tabular-nums">
              {rooms.length}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm opacity-60">Jump back into your favorite vibes</p>

        {rooms.length > 6 && (
          <label className="relative mt-4 block">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rooms"
              className="w-full rounded-xl border border-base-300 bg-base-200/50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:bg-base-100"
            />
          </label>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {isLoading ? (
          <ul className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex animate-pulse items-center gap-3 rounded-2xl px-3 py-2.5">
                <span className="h-10 w-10 rounded-xl bg-base-300" />
                <span className="h-3 flex-1 rounded-full bg-base-300" />
              </li>
            ))}
          </ul>
        ) : rooms.length === 0 ? (
          <div className="mx-1 rounded-2xl border border-dashed border-base-300 px-4 py-8 text-center">
            <p className="font-medium">No rooms yet</p>
            <p className="mt-1 text-sm opacity-60">Create your first one and invite a friend.</p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm opacity-60">No rooms match “{query}”.</p>
        ) : (
          <ul className="space-y-1">
            {filtered.map((room, i) => (
              <li key={room._id}>
                <button
                  onClick={() => navigate(`/room/${room._id}`)}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-base-200 active:scale-[0.98]"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition group-hover:scale-105 ${
                      TONES[i % TONES.length]
                    }`}
                  >
                    {room.roomName?.[0]?.toUpperCase() ?? "?"}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{room.roomName}</span>
                  <ChevronRightIcon className="h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-50" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>

      {onCreateRoom && (
        <div className="border-t border-base-300/60 p-3">
          <button
            onClick={onCreateRoom}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-base-content/20 py-3 text-sm font-semibold transition hover:border-primary/50 hover:bg-primary/5 hover:text-primary active:scale-[0.98]"
          >
            <PlusIcon className="h-4 w-4" />
            New room
          </button>
        </div>
      )}
    </aside>
  );
};

/* ───────────── Mobile: horizontal strip (sidebar is hidden < lg) ───────────── */

export const RoomStrip = () => {
  const navigate = useNavigate();
  const { rooms, isLoading } = useRooms();

  if (isLoading || rooms.length === 0) return null;

  return (
    <div className="lg:hidden">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] opacity-60">
        Your rooms
      </p>
      <ul className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1">
        {rooms.map((room, i) => (
          <li key={room._id} className="shrink-0">
            <button
              onClick={() => navigate(`/room/${room._id}`)}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-base-300 bg-base-100 py-1.5 pl-1.5 pr-4 text-sm font-medium transition active:scale-95"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  TONES[i % TONES.length]
                }`}
              >
                {room.roomName?.[0]?.toUpperCase() ?? "?"}
              </span>
              {room.roomName}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};