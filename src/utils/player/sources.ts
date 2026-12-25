import type { PlayerTrack, SoundSource, SourceEvents } from "./types";
import { createAudioSource } from "./audio";
import { createYoutubeSource } from "./youtube";

export type SourceType = "youtube" | "audio";

export const getSourceType = (track: PlayerTrack): SourceType =>
  track.youtube ? "youtube" : "audio";

// YouTube 規定影片畫面必須看得到，不能藏起來只播聲音
export const needsStage = (type: SourceType) => type === "youtube";

export const createSource = (
  type: SourceType,
  stage: HTMLElement,
  events: SourceEvents,
): SoundSource =>
  type === "youtube"
    ? createYoutubeSource(stage, events)
    : createAudioSource(events);
