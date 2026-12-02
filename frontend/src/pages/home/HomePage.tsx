import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { checkAuthQueryOptions } from "../../queryOptions/checkAuthOptions";
import Loading from "../../components/ui/loading";
import RoomBtn from "./components/roomBtn";
import CreateRoomPopup from "./components/createRoomPopup";
import JoinRoomPopup from "./components/joinRoomPopup";
import { RoomSidebar, RoomStrip } from "./components/roomSidebar";
import {
  Equalizer,
  ListIcon,
  LoginIcon,
  PlayIcon,
  PlusIcon,
  SkipIcon,
  SyncIcon,
  UsersIcon,
} from "./components/icons";

const FEATURES = [
  {
    icon: <ListIcon className="h-5 w-5" />,
    title: "Shared playlists",
    text: "Everyone can build the queue together, one link at a time.",
    tone: "bg-primary/15 text-primary",
  },
  {
    icon: <SyncIcon className="h-5 w-5" />,
    title: "Perfectly in sync",
    text: "Join late and you land at the exact same second as everyone else.",
    tone: "bg-secondary/15 text-secondary",
  },
  {
    icon: <SkipIcon className="h-5 w-5" />,
    title: "Vote to skip",
    text: "Not feeling a track? The room decides, majority wins.",
    tone: "bg-accent/15 text-accent",
  },
];

const SAMPLE_QUEUE = [
  { title: "Late night drive mix", meta: "12 videos", active: true },
  { title: "Lo-fi beats to relax", meta: "8 videos", active: false },
  { title: "Friday warm-up", meta: "20 videos", active: false },
];

export const HomePage = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const { isLoading } = useQuery(checkAuthQueryOptions);

  if (isLoading) return <Loading />;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-base-200">
      <RoomSidebar onCreateRoom={() => setShowCreate(true)} />

      <main className="relative min-w-0 flex-1 overflow-y-auto">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
          <div className="absolute -right-16 top-1/3 h-96 w-96 rounded-full bg-secondary/15 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div
            className="absolute inset-0 text-base-content opacity-[0.05]"
            style={{
              backgroundImage:
                "radial-gradient(currentColor 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
        </div>

        <div className="relative mx-auto flex min-h-full max-w-6xl flex-col px-6 lg:px-12">
          {/* ───── Top bar: brand on the left, quick actions on the right ───── */}
          <header className="flex items-center justify-between gap-4 border-b border-base-300/60 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-base-100 shadow ring-1 ring-base-300/60">
                <img
                  src="/assets/headset.png"
                  alt=""
                  className="h-6 w-6 object-contain"
                />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Room Vibes
              </span>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => setShowJoin(true)}
                className="cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition hover:bg-base-100 active:scale-95"
              >
                Join room
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-content shadow-md shadow-primary/30 transition hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
              >
                <PlusIcon className="h-4 w-4" />
                Create room
              </button>
            </div>
          </header>

          <div className="flex flex-1 flex-col justify-center gap-14 py-10">
            <RoomStrip />

            {/* ───── Hero ───── */}
            <section className="grid items-center gap-14 xl:grid-cols-[1.1fr_1fr]">
              <div>
                <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
                  Press play,
                  <br />
                  <span className="relative inline-block text-primary">
                    vibe together.
                    <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-primary/20" />
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-70">
                  Create a room, invite your friends, queue up videos and watch
                  them in perfect sync — with vote-to-skip so everyone stays in
                  control.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <RoomBtn
                    variant="primary"
                    icon={<PlusIcon className="h-5 w-5" />}
                    onClick={() => setShowCreate(true)}
                  >
                    Create Room
                  </RoomBtn>
                  <RoomBtn
                    variant="outline"
                    icon={<LoginIcon className="h-5 w-5" />}
                    onClick={() => setShowJoin(true)}
                  >
                    Join Room
                  </RoomBtn>
                </div>

                <p className="mt-6 flex items-center gap-2 text-sm opacity-60">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  Real-time rooms for you and your friends
                </p>
              </div>

              {/* ───── Decorative room preview ───── */}
              <div
                className="relative mx-auto w-full max-w-md"
                aria-hidden="true"
              >
                <div className="absolute -inset-6 rounded-[3rem] bg-primary/15 blur-2xl" />

                <div className="relative rotate-2 rounded-3xl border border-base-300/60 bg-base-100 p-4 shadow-2xl shadow-black/10 transition duration-500 hover:rotate-0">
                  <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-neutral text-neutral-content">
                    <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-primary/40 blur-3xl" />
                    <div className="absolute -bottom-10 -right-6 h-40 w-40 rounded-full bg-secondary/40 blur-3xl" />
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/15 backdrop-blur ring-1 ring-white/30">
                      <PlayIcon className="h-7 w-7" />
                    </span>
                    <span className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-medium">
                      <Equalizer className="h-3.5" />
                      Now playing
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex -space-x-2">
                      {[
                        "bg-primary/20 text-primary",
                        "bg-secondary/20 text-secondary",
                        "bg-accent/20 text-accent",
                      ].map((tone, i) => (
                        <span
                          key={i}
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 ring-base-100 ${tone}`}
                        >
                          {["A", "M", "J"][i]}
                        </span>
                      ))}
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-base-300 text-[11px] font-semibold ring-2 ring-base-100">
                        +2
                      </span>
                    </div>
                    <span className="flex items-center gap-2 rounded-full border border-base-300 px-3 py-1.5 text-xs font-medium">
                      <SkipIcon className="h-3.5 w-3.5" />
                      Vote skip
                      <span className="tabular-nums opacity-60">2/3</span>
                    </span>
                  </div>

                  <ul className="mt-4 space-y-1.5">
                    {SAMPLE_QUEUE.map((row) => (
                      <li
                        key={row.title}
                        className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${
                          row.active
                            ? "bg-primary/10 ring-1 ring-primary/30"
                            : "bg-base-200/60"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            row.active
                              ? "bg-primary text-primary-content"
                              : "bg-base-300"
                          }`}
                        >
                          {row.active ? (
                            <Equalizer className="h-3" />
                          ) : (
                            <ListIcon className="h-4 w-4" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {row.title}
                          </span>
                          <span className="block text-xs opacity-60">
                            {row.meta}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <span className="absolute -left-4 top-10 hidden items-center gap-2 rounded-full border border-base-300/60 bg-base-100 px-3 py-1.5 text-xs font-medium shadow-lg sm:flex">
                  <UsersIcon className="h-3.5 w-3.5 text-primary" />5 listening
                </span>
              </div>
            </section>

            {/* ───── Features ───── */}
            <section className="grid gap-4 sm:grid-cols-3">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-3xl border border-base-300/60 bg-base-100/80 p-5 shadow-lg shadow-black/5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl transition group-hover:scale-110 ${f.tone}`}
                  >
                    {f.icon}
                  </span>
                  <h3 className="mt-4 font-bold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed opacity-60">
                    {f.text}
                  </p>
                </div>
              ))}
            </section>
          </div>
        </div>
      </main>

      {showCreate && (
        <CreateRoomPopup togglePopup={() => setShowCreate(false)} />
      )}
      {showJoin && <JoinRoomPopup togglePopup={() => setShowJoin(false)} />}
    </div>
  );
};