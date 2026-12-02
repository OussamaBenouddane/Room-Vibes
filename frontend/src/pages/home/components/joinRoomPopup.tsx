import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { joinRoomMutationOptions } from "../../../queryOptions/joinRoomMutationOptions";
import { getRoomsQueryOptions } from "../../../queryOptions/getRoomsOptions";
import Modal from "./modal";
import { LoginIcon } from "./icons";
import { FieldError, INPUT, PopupActions } from "../../room/components/popupParts";

// Room ids are Mongo ObjectIds. Accept either the bare id or a pasted
// room link (https://.../room/<id>) by pulling the id out of whatever
// the user typed.
const ROOM_ID_REGEX = /[a-f0-9]{24}/i;

const JoinRoomPopup = ({ togglePopup }: { togglePopup: () => void }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [value, setValue] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const mutation = useMutation({
    ...joinRoomMutationOptions,
    onSuccess: (_data, roomId) => {
      queryClient.invalidateQueries({ queryKey: getRoomsQueryOptions.queryKey });
      togglePopup();
      navigate(`/room/${roomId}`);
    },
  });

  const handleChange = (next: string) => {
    setValue(next);
    setLocalError(null);
    if (mutation.isError) mutation.reset();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;

    const match = value.match(ROOM_ID_REGEX);
    if (!match) {
      setLocalError("Paste a room link or a 24-character room code.");
      return;
    }
    mutation.mutate(match[0]);
  };

  const error =
    localError ?? (mutation.isError ? (mutation.error as Error)?.message : null);

  return (
    <Modal
      title="Join a room"
      subtitle="Paste the link or code a friend sent you."
      icon={<LoginIcon className="h-6 w-6" />}
      onClose={togglePopup}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Room link or code</span>
          <input
            type="text"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="https://…/room/64f1c0…"
            autoFocus
            spellCheck={false}
            autoComplete="off"
            className={INPUT}
          />
        </label>

        {error && <FieldError>{error}</FieldError>}

        <PopupActions
          onCancel={togglePopup}
          submitLabel="Join room"
          pendingLabel="Joining..."
          isPending={mutation.isPending}
          disabled={!value.trim()}
        />
      </form>
    </Modal>
  );
};

export default JoinRoomPopup;