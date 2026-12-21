import type { MusicTrack } from "@/types";

export const musicTracks: MusicTrack[] = [
  {
    id: "golden-hour",
    title: "Golden Hour",
    mood: "Warm, romantic",
    duration: "0:18",
    src: "/audio/golden-hour.wav",
    genre: "Piano & Strings",
  },
  {
    id: "velvet-night",
    title: "Velvet Night",
    mood: "Candlelit, cinematic",
    duration: "0:18",
    src: "/audio/velvet-night.wav",
    genre: "Cello & Music Box",
  },
  {
    id: "blush-waltz",
    title: "Blush Waltz",
    mood: "Delicate, joyful",
    duration: "0:18",
    src: "/audio/blush-waltz.wav",
    genre: "Music Box Waltz",
  },
  {
    id: "garden-strings",
    title: "Garden Strings",
    mood: "Airy, botanical",
    duration: "0:18",
    src: "/audio/golden-hour.wav",
    genre: "String Ensemble",
  },
  {
    id: "mughal-nocturne",
    title: "Mughal Nocturne",
    mood: "Regal, intimate",
    duration: "0:18",
    src: "/audio/velvet-night.wav",
    genre: "Santoor & Strings",
  },
];

export const getMusic = (id?: string) => musicTracks.find((track) => track.id === id);
