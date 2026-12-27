export interface PlayerTrack {
  title: string;
  tag?: string; // 歌名後面括號裡的字，例如 OP1、特別篇
  english?: string; // 日文歌名的英文意思
  artist: string;
  youtube?: string; // YouTube 影片 ID
  src?: string; // 音檔網址
  source?: string; // 和整部作品的 source 不同時才寫
}

export interface PlayerAlbum {
  name: string; // 播放器選單上的名稱
  source: string; // 歌名下方的小字：來自哪部作品
  tracks: PlayerTrack[];
}

// 循環：播完歌單就停、整個歌單重複、單曲重複
export type LoopMode = "off" | "all" | "one";

// ad：正在播歌曲前的廣告
export type SourceState = "loading" | "ad" | "playing" | "paused";

export interface SourceEvents {
  onState: (state: SourceState) => void;
  onEnded: () => void;
  onError: () => void;
}

// 所有音源都實作這組介面，播放器面板不需要知道聲音從哪裡來。
// 要支援新的平台時，新增一個實作並在 sources.ts 的 createSource 登記即可
export interface SoundSource {
  load: (track: PlayerTrack, startAt: number) => void;
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void; // 0 ~ 100
  setMuted: (muted: boolean) => void; // 不影響音量的數值
  getTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}
