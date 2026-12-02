import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { useRoom } from "../../hooks/useRoom";
import type { Room } from "../../utils/types";
import { getYouTubeThumbnail } from "../../utils/youtube";
import Loading from "../../components/ui/loading";
import AddPlaylistPopup from "./components/addPlaylistPopup";
import AddLinkPopup from "./components/addLinkPopup";
import ConfirmPopup from "./components/confirmPopup";
import { useRoomDeletions } from "../../queryOptions/useRoomDeletions.ts";
import type { DeleteTarget } from "../../queryOptions/useRoomDeletions.ts";
import VideoPlayer from "./components/VideoPlayer";
import { SOLID_SURFACE } from "./components/popupParts";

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

const UserPlusIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M19 8v6M22 11h-6" />
  </Icon>
);

const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

const TrashIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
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

/** One consistent "add something" button used across the page. */
const AddButton = ({
  label,
  ariaLabel,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-sm font-semibold text-primary-content shadow-md shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40 active:translate-y-0 active:scale-95"
  >
    <PlusIcon className="h-4 w-4" />
    {label}
  </button>
);

/** Small trash button that sits at the right edge of a list row. */
const DeleteButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-base-content/50 transition hover:bg-error/10 hover:text-error active:scale-95"
  >
    <TrashIcon className="h-4 w-4" />
  </button>
);

/** Clipboard write with a fallback for non-secure (http) contexts. */
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
};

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

  const [inviteCopied, setInviteCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const handleInvite = async () => {
    if (!roomId) return;
    const ok = await copyToClipboard(roomId);
    if (!ok) return;
    setInviteCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setInviteCopied(false), 2200);
  };

  const deletions = useRoomDeletions(roomId!);
  const [pendingDelete, setPendingDelete] = useState<{
    target: DeleteTarget;
    label: string;
  } | null>(null);

  const closeDeleteConfirm = () => {
    if (deletions.isPending) return;
    deletions.reset();
    setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deletions.remove(pendingDelete.target);
      setPendingDelete(null);
    } catch {
      // the error is shown inside the dialog
    }
  };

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

  // Only the person who created the room can delete playlists and videos.
  const creator = (room as any).createdBy;
  const creatorId = typeof creator === "string" ? creator : creator?._id;
  const isCreator = !!currentUser?._id && creatorId === currentUser._id;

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
          existingNames={room.playlists.map((p) => p.playlistTitle)}
        />
      )}

      {showVideoPopup && (
        <AddLinkPopup
          togglePopup={() => setShowVideoPopup(false)}
          onSubmit={handleAddVideo}
        />
      )}

      {pendingDelete && (
        <ConfirmPopup
          title={pendingDelete.target.kind === "playlist" ? "Delete playlist?" : "Remove video?"}
          icon={<TrashIcon className="h-6 w-6" />}
          message={
            pendingDelete.target.kind === "playlist" ? (
              <>
                <strong className="font-semibold">{pendingDelete.label}</strong> and all of its
                videos will be removed for everyone in the room. This can't be undone.
              </>
            ) : (
              <>
                <strong className="break-all font-semibold">{pendingDelete.label}</strong> will be
                removed from this playlist for everyone in the room.
              </>
            )
          }
          confirmLabel={pendingDelete.target.kind === "playlist" ? "Delete playlist" : "Remove video"}
          pendingLabel="Deleting..."
          isPending={deletions.isPending}
          error={deletions.error}
          onConfirm={confirmDelete}
          onClose={closeDeleteConfirm}
        />
      )}

      <div className="relative min-h-screen overflow-x-hidden bg-base-200">
        {/* soft ambient glow */}
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -right-24 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

        {/* Invite toast */}
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
        >
          <div
            style={SOLID_SURFACE}
            className={`flex items-center gap-2.5 rounded-2xl border border-base-content/15 px-4 py-3 text-sm font-medium shadow-2xl shadow-black/30 transition duration-300 ${
              inviteCopied ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            }`}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success text-success-content">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            {inviteCopied ? "Invite code copied" : ""}
          </div>
        </div>

        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-base-300/60 bg-base-100/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-400 items-center justify-between gap-4 px-4 py-3 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
                aria-expanded={sidebarOpen}
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition active:scale-95 ${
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
              <button
                type="button"
                onClick={handleInvite}
                aria-label="Copy invite code"
                title="Copy invite code"
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition active:scale-95 ${
                  inviteCopied
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-base-300 hover:border-primary/40 hover:bg-primary/5"
                }`}
              >
                {inviteCopied ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <UserPlusIcon className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">{inviteCopied ? "Copied" : "Invite"}</span>
              </button>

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
                    <AddButton
                      label="New"
                      ariaLabel="Create playlist"
                      onClick={() => setShowPlaylistPopup(true)}
                    />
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
                          <li key={playlist._id} className="relative">
                            <button
                              onClick={() => setSelectedPlaylistId(playlist._id)}
                              className={`group relative flex w-full cursor-pointer items-center gap-3 rounded-2xl py-2.5 pl-3 ${
                                isCreator ? "pr-11" : "pr-3"
                              } text-left transition ${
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
                            {isCreator && (
                              <DeleteButton
                                label={`Delete playlist ${playlist.playlistTitle}`}
                                onClick={() =>
                                  setPendingDelete({
                                    target: { kind: "playlist", playlistId: playlist._id },
                                    label: playlist.playlistTitle,
                                  })
                                }
                              />
                            )}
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
                      className="flex min-w-40 shrink-0 cursor-pointer flex-col gap-2 rounded-2xl border border-base-300 bg-base-100 px-4 py-2.5 text-left transition hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]"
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
                    <AddButton label="Add" ariaLabel="Add video" onClick={openAddVideo} />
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
                        className="min-w-0 flex-1 cursor-pointer rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm outline-none transition focus:border-primary"
                      >
                        {room.playlists.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.playlistTitle}
                          </option>
                        ))}
                      </select>
                    )}
                    <AddButton
                      label="New"
                      ariaLabel="Create playlist"
                      onClick={() => setShowPlaylistPopup(true)}
                    />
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
                        <li key={`${link}-${index}`} className="relative">
                          <button
                            onClick={() => handlePlayVideo(selectedPlaylist._id, link)}
                            className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 ${
                              isCreator ? "pr-12" : ""
                            } text-left transition ${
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
                          {isCreator && (
                            <DeleteButton
                              label="Remove video"
                              onClick={() =>
                                setPendingDelete({
                                  target: {
                                    kind: "video",
                                    playlistId: selectedPlaylist._id,
                                    index,
                                    link,
                                  },
                                  label: prettyLink(link),
                                })
                              }
                            />
                          )}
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