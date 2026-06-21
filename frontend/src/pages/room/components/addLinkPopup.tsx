import { useState } from "react";
import { Input } from "../../../components/ui/input";
import Popup from "./popup";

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

  return (
    <Popup
      title="Add Video"
      onClose={togglePopup}
      onSubmit={() => onSubmit(link.trim())}
      submitLabel="Add Video"
      pendingLabel="Adding..."
      isSubmitting={isSubmitting}
      isSubmitDisabled={!link.trim()}
      widthClassName="w-125"
    >
      <Input
        type="url"
        placeholder="YouTube URL"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        autoFocus
      />
    </Popup>
  );
};

export default AddLinkPopup;