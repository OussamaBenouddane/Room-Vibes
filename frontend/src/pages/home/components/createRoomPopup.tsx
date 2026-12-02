import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createRoomMutationOptions } from "../../../queryOptions/createRoomMutationOptions";
import { getRoomsQueryOptions } from "../../../queryOptions/getRoomsOptions";
import Modal from "./modal";
import { PlusIcon } from "./icons";
import { FieldError, INPUT, PopupActions } from "../../room/components/popupParts";

const CreateRoomPopup = ({ togglePopup }: { togglePopup: () => void }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: "",
    allowGuests: true,
    maxUploads: 10,
    uploadCoolDown: 60,
  });

  const mutation = useMutation({
    ...createRoomMutationOptions,
    onSuccess: (data) => {
      // Keep the "Your rooms" list fresh for when the user comes back.
      queryClient.invalidateQueries({ queryKey: getRoomsQueryOptions.queryKey });
      togglePopup();
      navigate(`/room/${data.room._id}`);
    },
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const canSubmit = formData.name.trim().length > 0 && !mutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    mutation.mutate({ ...formData, name: formData.name.trim() });
  };

  return (
    <Modal
      title="Create a room"
      subtitle="Name it, then invite your friends in."
      icon={<PlusIcon className="h-6 w-6" />}
      onClose={togglePopup}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Room name</span>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Friday night vibes"
            maxLength={50}
            autoFocus
            className={INPUT}
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-base-content/15 bg-base-content/5 p-4 transition hover:border-primary/50">
          <span>
            <span className="block font-medium">Allow guests</span>
            <span className="block text-sm opacity-60">Let guests join this room</span>
          </span>
          <input
            type="checkbox"
            name="allowGuests"
            checked={formData.allowGuests}
            onChange={handleChange}
            className="peer sr-only"
          />
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-base-300 transition peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/30 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
        </label>

        {mutation.isError && (
          <FieldError>
            {(mutation.error as Error)?.message || "Couldn't create the room. Try again."}
          </FieldError>
        )}

        <PopupActions
          onCancel={togglePopup}
          submitLabel="Create room"
          pendingLabel="Creating..."
          isPending={mutation.isPending}
          disabled={!canSubmit}
        />
      </form>
    </Modal>
  );
};

export default CreateRoomPopup;