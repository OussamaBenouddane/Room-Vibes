import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { socket } from "../socket/socketClient";
import { getRoomByIdQueryOptions } from "../queryOptions/getRoomById";
import { createPlaylistMutationOptions } from "../queryOptions/createPlaylistMutationOptions";
import { useCurrentUser } from "./useCurrentUser";
import type { Playlist } from "../utils/types";

export interface PlaybackState {
  playlistId: string | null;
  currentLink: string | null;
  startedAt: string | null;
  isPlaying: boolean;
}

interface VoteState {
  count: number;
  needed: number;
}

// Minimal shape of the cached room query; extend with your real fields.
interface RoomInfo {
  room: {
    playlists: Playlist[];
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

const EMPTY_PLAYBACK: PlaybackState = {
  playlistId: null,
  currentLink: null,
  startedAt: null,
  isPlaying: false,
};

// Always derive the cache key from the same query options useQuery uses,
// so cache writes can never target a different key than the one being read.
const getRoomKey = (roomId: string): QueryKey =>
  getRoomByIdQueryOptions(roomId).queryKey;

// Pure helper: add a playlist to the cached room, ignoring duplicates.
// Used by BOTH the local mutation and the socket event, so whichever
// arrives first wins and the second is a harmless no-op.
function appendPlaylist(old: RoomInfo | undefined, playlist: Playlist): RoomInfo | undefined {
  if (!old) return old;
  if (old.room.playlists.some((p) => p._id === playlist._id)) return old;
  return {
    ...old,
    room: { ...old.room, playlists: [...old.room.playlists, playlist] },
  };
}

export function useRoom(roomId: string) {
  const queryClient = useQueryClient();
  const currentUser = useCurrentUser();

  const [showPlaylistPopup, setShowPlaylistPopup] = useState(false);
  const [showVideoPopup, setShowVideoPopup] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);

  const [playbackState, setPlaybackState] = useState<PlaybackState>(EMPTY_PLAYBACK);
  const [voteState, setVoteState] = useState<VoteState>({ count: 0, needed: 0 });

  useEffect(() => {
    const roomKey = getRoomKey(roomId);
    let hasConnectedBefore = false;

    // Fires on the first connection AND every reconnection.
    // (Socket.IO v3+ emits "reconnect" on socket.io, not on socket.)
    const onConnect = () => {
      socket.emit("join-room", roomId); // (re)sync playback + votes
      if (hasConnectedBefore) {
        // We missed events while offline, so refetch fresh room data.
        queryClient.invalidateQueries({ queryKey: roomKey });
      }
      hasConnectedBefore = true;
    };

    const onPlaylistAdded = (playlist: Playlist) => {
      queryClient.setQueryData<RoomInfo>(roomKey, (old) => appendPlaylist(old, playlist));
    };

    // A video was added anywhere in the room (by this client or another)
    // — patch it straight into the cache so it shows up immediately,
    // no refetch needed.
    const onVideoAdded = ({ playlistId, link }: { playlistId: string; link: string }) => {
      queryClient.setQueryData<RoomInfo>(roomKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          room: {
            ...old.room,
            playlists: old.room.playlists.map((p) =>
              p._id === playlistId ? { ...p, links: [...(p.links ?? []), link] } : p
            ),
          },
        };
      });
    };

    // Fired on join (to sync a new viewer) and any time playback changes
    // for anyone in the room (play, vote-skip, natural end).
    const onPlaybackSync = (state: PlaybackState) => setPlaybackState(state);
    const onPlaybackVotes = (votes: VoteState) => setVoteState(votes);

    socket.on("connect", onConnect);
    socket.on("playlist:added", onPlaylistAdded);
    socket.on("video:added", onVideoAdded);
    socket.on("playback:sync", onPlaybackSync);
    socket.on("playback:votes", onPlaybackVotes);

    socket.connect(); // triggers onConnect, which joins the room

    return () => {
      socket.off("connect", onConnect);
      socket.off("playlist:added", onPlaylistAdded);
      socket.off("video:added", onVideoAdded);
      socket.off("playback:sync", onPlaybackSync);
      socket.off("playback:votes", onPlaybackVotes);
      socket.disconnect();
    };
  }, [roomId, queryClient]);

  const { data: roomInfo, isLoading, isError } = useQuery(getRoomByIdQueryOptions(roomId));

  const createPlaylistMutation = useMutation({
    ...createPlaylistMutationOptions,
    onSuccess: (data) => {
      const playlist = data.playlist;

      // Show it immediately for the creator. Don't rely on the server
      // echoing "playlist:added" back to the sender (many servers use
      // socket.to(room).emit, which skips the sender).
      queryClient.setQueryData<RoomInfo>(getRoomKey(roomId), (old) =>
        appendPlaylist(old, playlist)
      );
      setSelectedPlaylistId(playlist._id);

      // Tell everyone else.
      socket.emit("playlist:add", { roomId, playlist });
      setShowPlaylistPopup(false);
    },
  });

  const handleCreatePlaylist = (name: string) => {
    if (!name || !roomId) return;
    createPlaylistMutation.mutate({ playlistName: name, roomId });
  };

  const handleAddVideo = (link: string) => {
    if (!link || !selectedPlaylistId) return;
    socket.emit("video:add", { roomId, playlistId: selectedPlaylistId, link });
    setShowVideoPopup(false);
  };

  const handlePlayVideo = (playlistId: string, link: string) => {
    socket.emit("playback:play", { roomId, playlistId, link });
  };

  const handleVoteNext = () => {
    if (!currentUser?._id) return;
    socket.emit("playback:vote-next", { roomId, userId: currentUser._id });
  };

  const handleVideoEnded = () => {
    if (!playbackState.currentLink) return;
    socket.emit("playback:ended", { roomId, link: playbackState.currentLink });
  };

  return {
    roomInfo, isLoading, isError,
    showPlaylistPopup, setShowPlaylistPopup,
    showVideoPopup, setShowVideoPopup,
    selectedPlaylistId, setSelectedPlaylistId,
    handleCreatePlaylist, handleAddVideo,
    handlePlayVideo, handleVoteNext, handleVideoEnded,
    playbackState, voteState, currentUser,
    isSubmitting: createPlaylistMutation.isPending,
  };
}