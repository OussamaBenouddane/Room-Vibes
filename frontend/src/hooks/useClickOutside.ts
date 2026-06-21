import { useEffect, useRef } from 'react';

const useClickOutside = <T extends HTMLElement = HTMLDivElement>(
  handler: () => void
) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if the clicked element is outside the referenced component
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler(); // Call the handler function (e.g., to close the element)
      }
    };

    // Attach the event listener to the document
    document.addEventListener('mousedown', handleClickOutside);

    // Cleanup the event listener on component unmount
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handler]); // Re-run if the handler changes

  return ref;
};

export default useClickOutside;