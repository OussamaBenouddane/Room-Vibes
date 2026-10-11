import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createRoomMutationOptions } from "../../../queryOptions/createRoomMutationOptions";
import { getRoomsQueryOptions } from "../../../queryOptions/getRoomsOptions";
import Modal from "./modal";
import { PlusIcon } from "./icons";

const INPUT =
  "w-full rounded-2xl border border-base-300 bg-base-200/50 px-4 py-3 text-base outline-none transition placeholder:opacity-50 focus:border-primary focus:bg-base-100 focus:ring-4 focus:ring-primary/15";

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

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-base-300 p-4 transition hover:border-primary/40">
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
          <p className="rounded-xl bg-error/10 px-4 py-2.5 text-sm text-error">
            {(mutation.error as Error)?.message || "Couldn't create the room. Try again."}
          </p>
        )}

        <div className="mt-1 flex justify-end gap-3">
          <button
            type="button"
            onClick={togglePopup}
            disabled={mutation.isPending}
            className="cursor-pointer rounded-xl px-5 py-2.5 font-medium transition hover:bg-base-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="cursor-pointer rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-content shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {mutation.isPending ? "Creating..." : "Create room"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateRoomPopup;