import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { useState } from "react";

import Loading from "../../components/ui/loading";
import {
  getRoomByIdQueryOptions,
  getRoomInfoKey,
} from "../../queryOptions/getRoomById";
import AddPlaylistPopup from "./components/addPlaylistPopup";
import AddLinkPopup from "./components/addLinkPopup";
import { createPlaylistMutationOptions } from "../../queryOptions/createPlaylistMutationOptions";

interface Member {
  _id: string;
  userName: string;
}

interface Playlist {
  _id: string;
  playlistTitle: string;
  links?: string[];
}

interface Room {
  roomName: string;
  members: Member[];
  playlists: Playlist[];
}

const RoomPage = () => {
  const { id: roomId } = useParams();
  const queryClient = useQueryClient();

  const [showPlaylistPopup, setShowPlaylistPopup] = useState(false);
  const [showVideoPopup, setShowVideoPopup] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null,
  );

  const {
    data: roomInfo,
    isLoading,
    isError,
  } = useQuery(getRoomByIdQueryOptions(roomId!));

  const createPlaylistMutation = useMutation({
    ...createPlaylistMutationOptions,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [getRoomInfoKey, roomId],
      });
      setShowPlaylistPopup(false);
    },
  });

  if (isLoading) return <Loading />;

  if (isError || !roomInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg opacity-70">
        Couldn't load this room.
      </div>
    );
  }

  const room: Room = roomInfo.room;

  // Default to the first playlist if none has been explicitly selected yet.
  const selectedPlaylist =
    room.playlists.find((playlist) => playlist._id === selectedPlaylistId) ??
    room.playlists[0] ??
    null;

  const handleCreatePlaylist = (name: string) => {
    if (!name || !roomId) return;

    createPlaylistMutation.mutate({
      playlistName: name,
      roomId,
    });
  };

  const handleAddVideo = (link: string) => {
    if (!link) return;

    // TODO: wire up an addVideo mutation once the endpoint exists.
    setShowVideoPopup(false);
  };

  return (
    <>
      {showPlaylistPopup && (
        <AddPlaylistPopup
          togglePopup={() => setShowPlaylistPopup(false)}
          onSubmit={handleCreatePlaylist}
          isSubmitting={createPlaylistMutation.isPending}
        />
      )}

      {showVideoPopup && (
        <AddLinkPopup
          togglePopup={() => setShowVideoPopup(false)}
          onSubmit={handleAddVideo}
        />
      )}

      <div className="min-h-screen bg-base-200 p-6">
        <div className="mx-auto max-w-7xl">
          {/* Header */}

          <div className="mb-8">
            <h1 className="text-5xl font-bold">{room.roomName}</h1>

            <p className="opacity-70 mt-2">
              {room.members.length} member
              {room.members.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Members */}

            <aside className="col-span-3">
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title text-xl">Members</h2>

                  <ul className="space-y-3 mt-2">
                    {room.members.map((member) => (
                      <li key={member._id} className="flex items-center gap-3">
                        <div className="avatar placeholder">
                          <div className="bg-primary text-primary-content rounded-full w-10">
                            <span>{member.userName?.[0]?.toUpperCase()}</span>
                          </div>
                        </div>

                        <span className="font-medium">{member.userName}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>

            {/* Playlists */}

            <section className="col-span-3">
              <div className="card bg-base-100 shadow-xl h-full">
                <div className="card-body">
                  <div className="flex justify-between items-center">
                    <h2 className="card-title text-xl">Playlists</h2>

                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowPlaylistPopup(true)}
                    >
                      +
                    </button>
                  </div>

                  <ul className="space-y-2 mt-3">
                    {room.playlists.map((playlist) => (
                      <li key={playlist._id}>
                        <button
                          onClick={() => setSelectedPlaylistId(playlist._id)}
                          className={`w-full text-left p-3 rounded-xl transition ${
                            selectedPlaylist?._id === playlist._id
                              ? "bg-primary text-primary-content"
                              : "hover:bg-base-200"
                          }`}
                        >
                          {playlist.playlistTitle}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Active Playlist */}

            <section className="col-span-6">
              <div className="card bg-base-100 shadow-xl h-full">
                <div className="card-body">
                  <div className="flex justify-between items-center">
                    <h2 className="card-title text-xl">
                      {selectedPlaylist ? selectedPlaylist.playlistTitle : "Playlist"}
                    </h2>

                    {selectedPlaylist && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setShowVideoPopup(true)}
                      >
                        + Add Video
                      </button>
                    )}
                  </div>

                  {!selectedPlaylist ? (
                    <div className="flex items-center justify-center h-full opacity-60 text-lg">
                      Select a playlist
                    </div>
                  ) : (
                    <ul className="space-y-3 mt-4">
                      {(selectedPlaylist.links ?? []).length === 0 ? (
                        <li className="opacity-60">No videos yet.</li>
                      ) : (
                        (selectedPlaylist.links ?? []).map((link, index) => (
                          <li
                            key={index}
                            className="p-4 rounded-xl bg-base-200 break-all hover:bg-base-300 transition"
                          >
                            {link}
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default RoomPage;