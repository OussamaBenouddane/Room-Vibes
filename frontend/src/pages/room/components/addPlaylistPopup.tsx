import { useState } from "react";
import Popup from "./popup";
import { INPUT } from "./popupParts";
import { ListIcon } from "../../home/components/icons";

interface AddPlaylistPopupProps {
  togglePopup: () => void;
  onSubmit: (name: string) => void;
  isSubmitting?: boolean;
  /** Names of playlists already in the room, used to block duplicates. */
  existingNames?: string[];
}

const normalize = (s: string) => s.trim().toLowerCase();

const AddPlaylistPopup = ({
  togglePopup,
  onSubmit,
  isSubmitting,
  existingNames = [],
}: AddPlaylistPopupProps) => {
  const [name, setName] = useState("");

  const trimmed = name.trim();
  const isDuplicate =
    trimmed.length > 0 &&
    existingNames.some((n) => normalize(n) === normalize(trimmed));

  return (
    <Popup
      title="Create playlist"
      subtitle="Group videos so the room can queue them together."
      icon={<ListIcon className="h-6 w-6" />}
      onClose={togglePopup}
      onSubmit={() => onSubmit(trimmed)}
      submitLabel="Create playlist"
      pendingLabel="Creating..."
      isSubmitting={isSubmitting}
      isSubmitDisabled={!trimmed || isDuplicate}
      error={isDuplicate ? "A playlist with this name already exists in this room." : null}
    >
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">Playlist name</span>
        <input
          type="text"
          placeholder="Late night drive mix"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          autoFocus
          className={INPUT}
        />
      </label>
    </Popup>
  );
};

export default AddPlaylistPopup;