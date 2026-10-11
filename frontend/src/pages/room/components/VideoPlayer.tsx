import { useEffect, useRef } from "react";
import { extractYouTubeId } from "../../../utils/youtube";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

let apiLoadPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise((resolve) => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => resolve();
  });

  return apiLoadPromise;
}

interface VideoPlayerProps {
  link: string;
  startedAt: string | null;
  onEnded: () => void;
}

const VideoPlayer = ({ link, startedAt, onEnded }: VideoPlayerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  useEffect(() => {
    let cancelled = false;
    const videoId = extractYouTubeId(link);
    if (!videoId || !containerRef.current) return;

    // Compute how far into the video we should start, based on when the
    // room says playback began — this is what keeps a newly-joined
    // viewer in sync with everyone else.
    const elapsedSeconds = startedAt
      ? Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000))
      : 0;

    loadYouTubeApi().then(() => {
      if (cancelled || !containerRef.current) return;

      if (playerRef.current) {
        playerRef.current.loadVideoById({ videoId, startSeconds: elapsedSeconds });
        return;
      }

      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: { autoplay: 1, start: elapsedSeconds },
        events: {
          onStateChange: (event: any) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              onEndedRef.current();
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link]);

  useEffect(() => {
    return () => {
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
  }, []);

  return (
    <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default VideoPlayer;