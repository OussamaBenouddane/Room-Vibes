import { useState } from "react";
import Popup from "./popup";
import { INPUT } from "./popupParts";
import { PlayIcon } from "../../home/components/icons";

interface AddLinkPopupProps {
  togglePopup: () => void;
  onSubmit: (link: string) => void;
  isSubmitting?: boolean;
}

const AddLinkPopup = ({
  togglePopup,
  onSubmit,
  isSubmitting,
}: AddLinkPopupProps) => {
  const [link, setLink] = useState("");
  const trimmed = link.trim();

  return (
    <Popup
      title="Add video"
      subtitle="Paste a YouTube link to add it to this playlist."
      icon={<PlayIcon className="h-6 w-6" />}
      onClose={togglePopup}
      onSubmit={() => onSubmit(trimmed)}
      submitLabel="Add video"
      pendingLabel="Adding..."
      isSubmitting={isSubmitting}
      isSubmitDisabled={!trimmed}
    >
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">YouTube link</span>
        <input
          type="text"
          placeholder="https://www.youtube.com/watch?v=…"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          autoFocus
          className={INPUT}
        />
      </label>
    </Popup>
  );
};

export default AddLinkPopup;