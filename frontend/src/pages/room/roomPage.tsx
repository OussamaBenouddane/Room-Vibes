import { useState } from "react";
import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { useRoom } from "../../hooks/useRoom";
import type { Room } from "../../utils/types";
import { getYouTubeThumbnail } from "../../utils/youtube";
import Loading from "../../components/ui/loading";
import AddPlaylistPopup from "./components/addPlaylistPopup";
import AddLinkPopup from "./components/addLinkPopup";
import VideoPlayer from "./components/VideoPlayer";

/* ───────────── Icons (inline, stroke style) ───────────── */

const Icon = ({
  className = "h-5 w-5",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

type IconProps = { className?: string };

const PlusIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

const PanelLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M9 3v18" />
  </Icon>
);

const SkipIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 4l10 8-10 8V4Z" fill="currentColor" />
    <path d="M19 5v14" />
  </Icon>
);

const ListIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M21 15V6" />
    <circle cx="18.5" cy="18" r="2.5" />
    <path d="M12 12H3M16 6H3M12 18H3" />
  </Icon>
);

const UsersIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
);

const VideoIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2" y="6" width="14" height="12" rx="2" />
    <path d="m22 8-6 4 6 4V8Z" />
  </Icon>
);

const PlayIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.1-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
  </svg>
);

const Equalizer = ({ active = true }: { active?: boolean }) => (
  <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
    {[
      { h: "60%", d: 0 },
      { h: "100%", d: 160 },
      { h: "45%", d: 320 },
    ].map(({ h, d }) => (
      <span
        key={d}
        className={`w-0.5 rounded-full bg-current ${active ? "animate-pulse" : ""}`}
        style={{ height: h, animationDelay: `${d}ms` }}
      />
    ))}
  </span>
);

/* ───────────── Helpers ───────────── */

const PANEL =
  "rounded-3xl border border-base-300/60 bg-base-100 shadow-lg shadow-black/5";

const SECTION_LABEL =
  "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] opacity-60";

const AVATAR_TONES = [
  "bg-primary/15 text-primary",
  "bg-secondary/15 text-secondary",
  "bg-accent/15 text-accent",
];

const prettyLink = (link: string) => link.replace(/^https?:\/\/(www\.)?/, "");

const Avatar = ({
  name,
  index,
  className = "h-8 w-8 text-xs",
}: {
  name?: string;
  index: number;
  className?: string;
}) => (
  <span
    className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
      AVATAR_TONES[index % AVATAR_TONES.length]
    } ${className}`}
  >
    {name?.[0]?.toUpperCase() ?? "?"}
  </span>
);

const MAX_AVATARS = 4;

/* ───────────── Page ───────────── */

const RoomPage = () => {
  const { id: roomId } = useParams();
  const {
    roomInfo, isLoading, isError,
    showPlaylistPopup, setShowPlaylistPopup,
    showVideoPopup, setShowVideoPopup,
    selectedPlaylistId, setSelectedPlaylistId,
    handleCreatePlaylist, handleAddVideo,
    handlePlayVideo, handleVoteNext, handleVideoEnded,
    playbackState, voteState, currentUser,
    isSubmitting,
  } = useRoom(roomId!);

  // Open by default on desktop, closed on small screens (where it stacks on top).
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 1024
  );

  if (isLoading) return <Loading />;
  if (isError || !roomInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center text-lg opacity-70">
        Couldn't load this room.
      </div>
    );
  }

  const room: Room = roomInfo.room;
  const selectedPlaylist =
    room.playlists.find((p) => p._id === selectedPlaylistId) ?? room.playlists[0] ?? null;
  const selectedLinks = selectedPlaylist?.links ?? [];

  const nowPlayingPlaylist = playbackState.playlistId
    ? room.playlists.find((p) => p._id === playbackState.playlistId)
    : null;

  const extraMembers = Math.max(0, room.members.length - MAX_AVATARS);
  const votePct =
    voteState.needed > 0 ? Math.min(100, (voteState.count / voteState.needed) * 100) : 0;

  const openAddVideo = () => {
    if (!selectedPlaylist) return;
    // The list falls back to the first playlist when nothing is selected,
    // so make that choice explicit before the popup submits.
    setSelectedPlaylistId(selectedPlaylist._id);
    setShowVideoPopup(true);
  };

  return (
    <>
      {showPlaylistPopup && (
        <AddPlaylistPopup
          togglePopup={() => setShowPlaylistPopup(false)}
          onSubmit={handleCreatePlaylist}
          isSubmitting={isSubmitting}
        />
      )}

      {showVideoPopup && (
        <AddLinkPopup
          togglePopup={() => setShowVideoPopup(false)}
          onSubmit={handleAddVideo}
        />
      )}

      <div className="relative min-h-screen overflow-x-hidden bg-base-200">
        {/* soft ambient glow */}
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -right-24 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-base-300/60 bg-base-100/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-400 items-center justify-between gap-4 px-4 py-3 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
                aria-expanded={sidebarOpen}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
                  sidebarOpen
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-base-300 hover:bg-base-200"
                }`}
              >
                <PanelLeftIcon className="h-4.5 w-4.5" />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-50">
                  Watch room
                </p>
                <h1 className="truncate text-lg font-bold leading-tight md:text-xl">
                  {room.roomName}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="flex -space-x-2">
                {room.members.slice(0, MAX_AVATARS).map((member, i) => (
                  <Avatar
                    key={member._id}
                    name={member.userName}
                    index={i}
                    className="h-8 w-8 text-xs ring-2 ring-base-100"
                  />
                ))}
                {extraMembers > 0 && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-base-300 text-[11px] font-semibold ring-2 ring-base-100">
                    +{extraMembers}
                  </span>
                )}
              </div>
              <span className="hidden text-sm opacity-60 sm:inline">
                {room.members.length} online
              </span>
            </div>
          </div>
        </header>

        <div className="relative mx-auto max-w-400 px-4 py-6 lg:px-8">
          <div
            className={`grid grid-cols-1 gap-5 ${
              sidebarOpen
                ? "lg:grid-cols-[17rem_minmax(0,1fr)_22rem]"
                : "lg:grid-cols-[minmax(0,1fr)_22rem]"
            }`}
          >
            {/* ───── Left: playlists + members (collapsible) ───── */}
            {sidebarOpen && (
              <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                <section className={`${PANEL} p-2`}>
                  <div className="flex items-center justify-between px-3 pb-2 pt-3">
                    <h2 className={SECTION_LABEL}>
                      <ListIcon className="h-4 w-4" />
                      Playlists
                    </h2>
                    <button
                      onClick={() => setShowPlaylistPopup(true)}
                      aria-label="Create playlist"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-content shadow-sm transition hover:scale-105 active:scale-95"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>

                  {room.playlists.length === 0 ? (
                    <p className="mx-1 mb-1 rounded-2xl border border-dashed border-base-300 px-3 py-6 text-center text-sm opacity-60">
                      No playlists yet.
                      <br />
                      Create the first one.
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-1 overflow-y-auto">
                      {room.playlists.map((playlist) => {
                        const isSelected = selectedPlaylist?._id === playlist._id;
                        const isNowPlaying =
                          playbackState.isPlaying && playbackState.playlistId === playlist._id;
                        const count = playlist.links?.length ?? 0;

                        return (
                          <li key={playlist._id}>
                            <button
                              onClick={() => setSelectedPlaylistId(playlist._id)}
                              className={`group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                                isSelected ? "bg-primary/10" : "hover:bg-base-200"
                              }`}
                            >
                              {isSelected && (
                                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                              )}
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                                  isSelected
                                    ? "bg-primary text-primary-content"
                                    : "bg-base-200 text-base-content/60 group-hover:bg-base-300"
                                }`}
                              >
                                {isNowPlaying ? (
                                  <Equalizer />
                                ) : (
                                  <ListIcon className="h-4 w-4" />
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block truncate text-sm font-medium ${
                                    isSelected ? "text-primary" : ""
                                  }`}
                                >
                                  {playlist.playlistTitle}
                                </span>
                                <span className="block text-xs opacity-60">
                                  {count} video{count !== 1 ? "s" : ""}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <section className={`${PANEL} p-2`}>
                  <div className="flex items-center justify-between px-3 pb-2 pt-3">
                    <h2 className={SECTION_LABEL}>
                      <UsersIcon className="h-4 w-4" />
                      Members
                    </h2>
                    <span className="rounded-full bg-base-200 px-2 py-0.5 text-xs font-medium tabular-nums">
                      {room.members.length}
                    </span>
                  </div>

                  <ul className="max-h-64 space-y-0.5 overflow-y-auto">
                    {room.members.map((member, i) => (
                      <li
                        key={member._id}
                        className="flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-base-200"
                      >
                        <Avatar name={member.userName} index={i} className="h-8 w-8 text-xs" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {member.userName}
                        </span>
                        {member._id === currentUser?._id && (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                            You
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              </aside>
            )}

            {/* ───── Center: player ───── */}
            <main className="min-w-0">
              <section
                className={`overflow-hidden rounded-3xl border border-base-300/60 bg-base-100 shadow-2xl shadow-black/10`}
              >
                {playbackState.currentLink ? (
                  <div className="bg-black [&>div]:rounded-none">
                    <VideoPlayer
                      key={playbackState.currentLink}
                      link={playbackState.currentLink}
                      startedAt={playbackState.startedAt}
                      onEnded={handleVideoEnded}
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center gap-4 bg-base-300/40 px-6 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-base-100 text-primary shadow-lg">
                      <PlayIcon className="h-7 w-7" />
                    </span>
                    <div>
                      <p className="text-lg font-semibold">Nothing playing yet</p>
                      <p className="mt-1 max-w-sm text-sm opacity-60">
                        Pick a video from the queue and everyone in the room will watch it
                        together.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                      {playbackState.isPlaying ? <Equalizer /> : <PlayIcon className="h-3 w-3" />}
                      Now playing
                    </p>
                    <p className="mt-1 truncate text-base font-medium">
                      {playbackState.currentLink
                        ? prettyLink(playbackState.currentLink)
                        : "Nothing selected"}
                    </p>
                    {nowPlayingPlaylist && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm opacity-60">
                        <ListIcon className="h-3.5 w-3.5" />
                        {nowPlayingPlaylist.playlistTitle}
                      </p>
                    )}
                  </div>

                  {playbackState.currentLink && (
                    <button
                      onClick={handleVoteNext}
                      className="flex min-w-40 shrink-0 flex-col gap-2 rounded-2xl border border-base-300 bg-base-100 px-4 py-2.5 text-left transition hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]"
                    >
                      <span className="flex items-center justify-between gap-3 text-sm font-medium">
                        <span className="flex items-center gap-2">
                          <SkipIcon className="h-4 w-4" />
                          Vote skip
                        </span>
                        <span className="tabular-nums opacity-60">
                          {voteState.count}/{voteState.needed}
                        </span>
                      </span>
                      <span className="h-1 w-full overflow-hidden rounded-full bg-base-300">
                        <span
                          className="block h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${votePct}%` }}
                        />
                      </span>
                    </button>
                  )}
                </div>
              </section>
            </main>

            {/* ───── Right: videos ───── */}
            <section
              className={`${PANEL} flex flex-col overflow-hidden lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:self-start`}
            >
              <div className="space-y-3 border-b border-base-300/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className={SECTION_LABEL}>
                      <VideoIcon className="h-4 w-4" />
                      Up next
                    </h2>
                    <p className="mt-1.5 truncate text-lg font-semibold leading-tight">
                      {selectedPlaylist ? selectedPlaylist.playlistTitle : "No playlist"}
                    </p>
                    {selectedPlaylist && (
                      <p className="text-xs opacity-60">
                        {selectedLinks.length} video{selectedLinks.length !== 1 ? "s" : ""}
                      </p>
                    )}
                  </div>

                  {selectedPlaylist && (
                    <button
                      onClick={openAddVideo}
                      className="btn btn-primary btn-sm gap-1.5 rounded-xl"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Add
                    </button>
                  )}
                </div>

                {/* When the sidebar is hidden, keep playlist switching available here */}
                {!sidebarOpen && (
                  <div className="flex items-center gap-2">
                    {room.playlists.length > 0 && (
                      <select
                        value={selectedPlaylist?._id ?? ""}
                        onChange={(e) => setSelectedPlaylistId(e.target.value)}
                        aria-label="Choose playlist"
                        className="min-w-0 flex-1 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm outline-none transition focus:border-primary"
                      >
                        {room.playlists.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.playlistTitle}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      onClick={() => setShowPlaylistPopup(true)}
                      aria-label="Create playlist"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-base-300 transition hover:bg-base-200 active:scale-95"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-2">
                {!selectedPlaylist ? (
                  <div className="m-2 rounded-2xl border border-dashed border-base-300 px-4 py-10 text-center text-sm opacity-60">
                    Create or select a playlist to see its videos.
                  </div>
                ) : selectedLinks.length === 0 ? (
                  <div className="m-2 rounded-2xl border border-dashed border-base-300 px-4 py-10 text-center text-sm opacity-60">
                    No videos yet.
                    <br />
                    Add the first one!
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {selectedLinks.map((link, index) => {
                      const isActive =
                        playbackState.currentLink === link &&
                        (!playbackState.playlistId ||
                          playbackState.playlistId === selectedPlaylist._id);
                      const thumbnail = getYouTubeThumbnail(link);

                      return (
                        <li key={`${link}-${index}`}>
                          <button
                            onClick={() => handlePlayVideo(selectedPlaylist._id, link)}
                            className={`group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${
                              isActive
                                ? "bg-primary/10 ring-1 ring-primary/30"
                                : "hover:bg-base-200"
                            }`}
                          >
                            <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-base-300">
                              {thumbnail && (
                                <img
                                  src={thumbnail}
                                  alt=""
                                  loading="lazy"
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                              )}
                              <div
                                className={`absolute inset-0 flex items-center justify-center bg-black/50 text-white transition ${
                                  isActive
                                    ? "opacity-100"
                                    : "opacity-0 group-hover:opacity-100"
                                }`}
                              >
                                {isActive && playbackState.isPlaying ? (
                                  <Equalizer />
                                ) : (
                                  <PlayIcon className="h-6 w-6" />
                                )}
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-50">
                                #{index + 1}
                                {isActive && (
                                  <span className="ml-2 text-primary opacity-100">Playing</span>
                                )}
                              </p>
                              <p className="mt-0.5 line-clamp-2 break-all text-sm font-medium leading-snug">
                                {prettyLink(link)}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default RoomPage;