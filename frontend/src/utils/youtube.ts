const YOUTUBE_ID_REGEX =
  /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/;

export function extractYouTubeId(link: string): string | null {
  const match = link.match(YOUTUBE_ID_REGEX);
  return match ? match[1] : null;
}

export function getYouTubeThumbnail(link: string): string | null {
  const id = extractYouTubeId(link);
  return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null;
}