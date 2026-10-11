export interface Member {
  _id: string;
  userName: string;
}

export interface Playlist {
  _id: string;
  playlistTitle: string;
  links?: string[];
}

export interface Room {
  roomName: string;
  members: Member[];
  playlists: Playlist[];
}