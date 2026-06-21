import { useState } from "react";
import { Input } from "../../../components/ui/input";
import Popup from "./popup";

interface AddPlaylistPopupProps {
  togglePopup: () => void;
  onSubmit: (name: string) => void;
  isSubmitting?: boolean;
}

const AddPlaylistPopup = ({
  togglePopup,
  onSubmit,
  isSubmitting,
}: AddPlaylistPopupProps) => {
  const [name, setName] = useState("");

  return (
    <Popup
      title="Create Playlist"
      onClose={togglePopup}
      onSubmit={() => onSubmit(name.trim())}
      submitLabel="Create"
      pendingLabel="Creating..."
      isSubmitting={isSubmitting}
      isSubmitDisabled={!name.trim()}
      widthClassName="w-100"
    >
      <Input
        type="text"
        placeholder="Playlist Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
      />
    </Popup>
  );
};

export default AddPlaylistPopup;