import { useQuery } from "@tanstack/react-query";
import { getRoomsQueryOptions } from "../../../queryOptions/getRoomsOptions";
import { useNavigate } from "react-router-dom";

export const RoomSidebar = () => {
  const navigate = useNavigate();
  const { data: rooms, isLoading } = useQuery(getRoomsQueryOptions);

  function handleClickRoom(roomId: string) {
    navigate(`/room/${roomId}`);
  }

  if (isLoading) return null;

  return (
    <aside className="w-64 h-screen border-r bg-base-100 p-4 flex flex-col">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Your Rooms</h2>
        <p className="text-sm opacity-70">Jump back into your favorite vibes</p>
      </div>

      <nav className="h-50 overflow-y-auto pr-1">
        <ul className="space-y-2">
          {rooms.rooms.map((room: any) => (
            <li key={room._id}>
              <button
                className="
              w-full
              rounded-lg
              px-4
              py-3
              text-left
              transition
              bg-red-50
              hover:bg-red-200
              active:scale-[0.98]
              cursor-pointer
            "
                onClick={() => handleClickRoom(room._id)}
              >
                {room.roomName}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};
