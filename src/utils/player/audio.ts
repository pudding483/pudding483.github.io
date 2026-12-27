import type { SoundSource, SourceEvents } from "./types";

// 直接播放音檔。audio 元素不放進頁面，所以換頁時不會中斷
export const createAudioSource = (events: SourceEvents): SoundSource => {
  const audio = document.createElement("audio");
  let isDestroyed = false;

  const on = (name: string, handler: () => void) =>
    audio.addEventListener(name, () => !isDestroyed && handler());

  on("waiting", () => events.onState("loading"));
  on("playing", () => events.onState("playing"));
  on("pause", () => !audio.ended && events.onState("paused"));
  on("ended", events.onEnded);
  on("error", events.onError);

  // 被瀏覽器擋下或切歌打斷都會 reject；檔案錯誤則由 error 事件處理
  const play = () =>
    audio.play().catch(() => {
      if (!isDestroyed && !audio.error && audio.paused)
        events.onState("paused");
    });

  return {
    load: (track, startAt) => {
      events.onState("loading");
      audio.src = track.src!;
      audio.currentTime = startAt;
      void play();
    },
    play: () => void play(),
    pause: () => audio.pause(),
    seek: (seconds) => {
      audio.currentTime = seconds;
    },
    setVolume: (volume) => {
      audio.volume = volume / 100;
    },
    setMuted: (muted) => {
      audio.muted = muted;
    },
    getTime: () => audio.currentTime,
    getDuration: () => audio.duration || 0,
    destroy: () => {
      isDestroyed = true;
      audio.pause();
      audio.removeAttribute("src");
    },
  };
};
