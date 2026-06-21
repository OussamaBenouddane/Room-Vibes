import { useQuery } from "@tanstack/react-query";
import { getRoomsQueryOptions } from "../../queryOptions/getRoomsOptions";
import { checkAuthQueryOptions } from "../../queryOptions/checkAuthOptions";
import Loading from "../../components/ui/loading";
import RoomBtn from "./components/roomBtn";
import { useState } from "react";
import CreateRoomPopup from "./components/createRoomPopup";
import { useThemeStore } from "../../stores/themeStore";
import { RoomSidebar } from "./components/roomSidebar";

export const HomePage = () => {
  const [openPopup, setOpenPopup] = useState(false);
  const togglePopup = () => setOpenPopup(!openPopup);
  const { toggle: toggleTheme } = useThemeStore();

  const { data: user, isLoading } = useQuery(checkAuthQueryOptions);

  if (isLoading) return <Loading />;

  return (
    <div className="w-screen h-screen flex bg-base-200">
      <RoomSidebar />

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-2xl text-center">
          <img
            src="/assets/headset.png"
            className="w-28 mx-auto mb-6"
            alt="Room Vibes"
          />

          <h1 className="text-5xl font-extrabold mb-4">Room Vibes</h1>

          <p className="text-lg opacity-75 mb-10">
            Create a room, invite your friends, share music, and vibe together
            in real time.
          </p>

          <div className="flex justify-center gap-4 mb-8">
            <RoomBtn
              className="bg-primary text-primary-content"
              onClick={togglePopup}
            >
              Create Room
            </RoomBtn>

            <RoomBtn className="btn-outline">Join Room</RoomBtn>
          </div>

          <button
            onClick={toggleTheme}
            className="text-sm opacity-60 hover:opacity-100 transition cursor-pointer"
          >
            Toggle Theme
          </button>
        </div>
      </main>

      {openPopup && <CreateRoomPopup togglePopup={togglePopup} />}
    </div>
  );
};
