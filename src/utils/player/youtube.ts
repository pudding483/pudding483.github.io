import type { SoundSource, SourceEvents } from "./types";

// 只列出有用到的部分，完整 API：https://developers.google.com/youtube/iframe_api_reference
interface YTPlayer {
  loadVideoById: (options: { videoId: string; startSeconds: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (element: HTMLElement, options: object) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const BUFFERING = 3;

let apiPromise: Promise<YTNamespace> | null = null;

// 第一次播放才載入 API，沒按播放的訪客不會連到 YouTube
const loadApi = () => {
  apiPromise ??= new Promise<YTNamespace>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      apiPromise = null; // 讓下一次播放可以重試
      script.remove();
      reject(new Error("YouTube IFrame API failed to load"));
    };
    document.head.append(script);
  });
  return apiPromise;
};

export const createYoutubeSource = (
  stage: HTMLElement,
  events: SourceEvents,
): SoundSource => {
  let player: YTPlayer | null = null;
  let isReady = false;
  let isDestroyed = false;
  let volume = 100;
  // API 還沒準備好時先記下要播什麼，準備好後以最後一次的要求為準
  let wanted = { videoId: "", startSeconds: 0 };
  let shouldPlay = true;

  const start = () => {
    player!.setVolume(volume);
    player!.loadVideoById(wanted);
    if (!shouldPlay) player!.pauseVideo();
  };

  const init = async () => {
    try {
      const YT = await loadApi();
      if (isDestroyed) return;
      const mount = document.createElement("div");
      stage.replaceChildren(mount);
      player = new YT.Player(mount, {
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        // 面板已有進度和音量，畫面太小放不下 YouTube 的控制項；官方只能整組隱藏
        playerVars: { playsinline: 1, rel: 0, controls: 0 },
        events: {
          onReady: () => {
            if (isDestroyed) return;
            isReady = true;
            start();
          },
          onStateChange: ({ data }: { data: number }) => {
            if (isDestroyed) return;
            if (data === ENDED) events.onEnded();
            else if (data === PLAYING) events.onState("playing");
            else if (data === PAUSED) events.onState("paused");
            else if (data === BUFFERING) events.onState("loading");
          },
          onAutoplayBlocked: () => !isDestroyed && events.onState("paused"),
          onError: () => !isDestroyed && events.onError(),
        },
      });
    } catch {
      if (!isDestroyed) events.onError();
    }
  };

  return {
    load: (track, startAt) => {
      wanted = { videoId: track.youtube!, startSeconds: startAt };
      shouldPlay = true;
      events.onState("loading");
      if (isReady) start();
      else if (!player) void init();
    },
    play: () => {
      shouldPlay = true;
      if (isReady) player!.playVideo();
    },
    pause: () => {
      shouldPlay = false;
      if (isReady) player!.pauseVideo();
      else events.onState("paused");
    },
    seek: (seconds) => isReady && player!.seekTo(seconds, true),
    setVolume: (value) => {
      volume = value;
      if (isReady) player!.setVolume(value);
    },
    getTime: () => (isReady ? player!.getCurrentTime() : wanted.startSeconds),
    getDuration: () => (isReady ? player!.getDuration() : 0),
    destroy: () => {
      isDestroyed = true;
      player?.destroy();
      stage.replaceChildren();
    },
  };
};
