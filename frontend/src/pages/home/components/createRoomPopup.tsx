import { useMutation } from "@tanstack/react-query";
import { Input } from "../../../components/ui/input";
import useClickOutside from "../../../hooks/useClickOutside";
import { createRoomMutationOptions } from "../../../queryOptions/createRoomMutationOptions";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CreateRoomPopup = ({ togglePopup }: { togglePopup: () => void }) => {
  const navigate = useNavigate();
  const popupRef = useClickOutside(() => togglePopup());
  const [formData, setFormData] = useState({
    name: "",
    allowGuests: true,
    maxUploads: 10,
    uploadCoolDown: 60,
  });
  const mutation = useMutation({
    ...createRoomMutationOptions,
    onSuccess: (data) => {
      togglePopup();
      const roomId = data.room._id;
      navigate(`/room/${roomId}`);
    },
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleCreateRoom = (e: React.MouseEvent) => {
    e.preventDefault();
    console.log("create room");
    mutation.mutate(formData);
  };
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-md">
      <div ref={popupRef}>
        <form className="flex flex-col gap-3 items-start bg-white p-5 rounded-2xl">
          <Input
            type="text"
            name="name"
            placeholder="Room Name"
            onChange={handleChange}
          />

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="allowGuests"
              onChange={handleChange}
              defaultChecked={true}
              className="cursor-pointer w-5 h-5"
            />
            <span>Allow Guests</span>
          </label>

          <button
            onClick={handleCreateRoom}
            className="px-3 py-2 bg-blue-200 rounded-4xl cursor-pointer font-bold"
          >
            Create Room
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomPopup;
