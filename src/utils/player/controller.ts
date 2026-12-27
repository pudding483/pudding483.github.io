import type {
  LoopMode,
  PlayerAlbum,
  PlayerTrack,
  SoundSource,
  SourceState,
} from "./types";
import {
  createSource,
  getSourceType,
  needsStage,
  type SourceType,
} from "./sources";

// 側欄和手機選單各有一份面板，換頁時面板也會整個換掉，
// 所以播放狀態只存在這裡，面板只負責顯示

type Status = "idle" | "error" | SourceState;

const PROGRESS_INTERVAL_MS = 500;
const LOOP_MODES: LoopMode[] = ["off", "all", "one"]; // 循環按鈕每按一次的切換順序

const state = {
  open: false,
  docked: false, // 影片是否在左下角的小視窗
  index: 0, // 在所有曲目中的位置
  album: 0, // 清單正在顯示的作品，不一定是播放中的那一部
  status: "idle" as Status,
  volume: 50,
  muted: false, // 使用者按喇叭靜音
  adMuted: false, // 廣告時自動靜音，廣告結束就解除
  loop: "off" as LoopMode,
  shuffle: false,
  time: 0,
  duration: 0,
};

const tracks: PlayerTrack[] = [];
const albums: { start: number; end: number }[] = []; // 每部作品在 tracks 裡的範圍
let queue: number[] = []; // 播放中的那部作品的播放順序，隨機播放時是打亂的
let source: SoundSource | null = null;
let sourceType: SourceType | null = null;
let stage: HTMLElement | null = null;
let dock: HTMLElement | null = null;
let failedInARow = 0;
let isSeeking = false;
let drawerObserver: MutationObserver | null = null;

const getViews = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-music-player]"));

// 斷點和 Sidebar.astro 一致：這個寬度以上才有側欄，也才放得下小視窗
const desktopQuery = window.matchMedia("(min-width: 960px)");

const isActive = () => ["loading", "ad", "playing"].includes(state.status);

const isMuted = () => state.muted || state.adMuted;

// 音量拉到 0 也算沒有聲音
const isSilent = () => isMuted() || state.volume === 0;

const formatTime = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/* ---------- 小視窗的位置 ---------- */

const STICKY_TOP = 72; // 側欄捲動後停住的位置，也是小視窗在左上角時的上緣
const DOCK_HEIGHT = 230;
const GAP = 16;
const DOCK_TOP_SPACE = STICKY_TOP + DOCK_HEIGHT + GAP;

// 頁面頂端時 banner 把側欄往下推，小視窗放左上角的空位；
// 往下捲到放不下時，改到左下角，側欄同時縮短讓出空間
const updateDockPlace = (remeasure = false) => {
  const sidebar = document.querySelector<HTMLElement>("#sidebar");
  const cards = sidebar?.querySelector(".sidebar-wrapper-container");
  if (!sidebar || !cards) return;

  const setPlace = (place: "none" | "top" | "bottom") => {
    getViews().forEach((view) => {
      view.dataset.docked = place;
    });
    if (dock) dock.dataset.place = place;
  };

  if (remeasure) {
    getViews().forEach((view) => {
      view.dataset.docked = "none";
    });
    sidebar.style.minHeight = "";
  }

  const { top } = cards.getBoundingClientRect();
  if (state.docked && top < DOCK_TOP_SPACE) {
    // 內容少的頁面由側欄決定高度。先固定住高度再縮短卡片，
    // 否則頁面變短會改變捲動位置，小視窗就會來回跳
    if (!sidebar.style.minHeight)
      sidebar.style.minHeight = `${sidebar.offsetHeight}px`;
    // 側欄還在跟著頁面往上移時，可用的高度也會跟著變
    const available =
      window.innerHeight - DOCK_HEIGHT - GAP * 2 - Math.max(top, STICKY_TOP);
    sidebar.style.setProperty("--dock-cards-height", `${available}px`);
    setPlace("bottom");
  } else {
    setPlace(state.docked ? "top" : "none");
    sidebar.style.minHeight = "";
  }
};

/* ---------- 播放順序 ---------- */

const getAlbumOf = (index: number) =>
  albums.findIndex(({ end }) => index < end);

const getAlbumOrder = () => {
  const { start: first, end } = albums[getAlbumOf(state.index)];
  return Array.from({ length: end - first }, (_, offset) => first + offset);
};

const shuffle = (order: number[]) => {
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

// 目前這首留在原位。隨機播放時從它開始，其他歌打亂接在後面
const buildQueue = () => {
  const order = getAlbumOrder();
  queue = state.shuffle
    ? [state.index, ...shuffle(order.filter((index) => index !== state.index))]
    : order;
};

// 整部播完後回到開頭。隨機播放時重新打亂，並避免同一首連播兩次
const startNewRound = () => {
  const order = getAlbumOrder();
  if (state.shuffle && shuffle(order)[0] === state.index)
    order.push(order.shift()!);
  queue = order;
  [state.index] = order;
};

const isLastInQueue = () => queue.at(-1) === state.index;

/* ---------- 顯示 ---------- */

const getTag = ({ tag }: PlayerTrack) => (tag ? `(${tag})` : "");
const getName = (track: PlayerTrack) =>
  [track.title, getTag(track)].filter(Boolean).join(" ");

// 版面放不下的內容，游標停在上面時完整顯示
const getTooltip = (track: PlayerTrack) =>
  [getName(track), track.english, track.artist, track.source]
    .filter(Boolean)
    .join("\n");

// 歌名下方的小字：來源，日文歌再加上英文意思
const getSubtitle = ({ source: from, english }: PlayerTrack) =>
  [from, english].filter(Boolean).join(" · ");

const renderProgress = () => {
  getViews().forEach((view) => {
    const seek = view.querySelector<HTMLInputElement>("[data-seek]")!;
    seek.max = String(state.duration || 1);
    seek.disabled = !state.duration;
    if (!isSeeking) seek.value = String(state.time);
    seek.setAttribute("aria-valuetext", formatTime(state.time));
    view.querySelector("[data-time]")!.textContent = formatTime(state.time);
    view.querySelector("[data-duration]")!.textContent = formatTime(
      state.duration,
    );
  });
};

const renderVolume = () => {
  getViews().forEach((view) => {
    view.dataset.muted = String(isSilent());
    const button = view.querySelector<HTMLElement>("[data-volume-toggle]")!;
    const { muteLabel = "", unmuteLabel = "" } = button.dataset;
    const label = isSilent() ? unmuteLabel : muteLabel;
    button.title = label;
    button.setAttribute("aria-label", label);
    view.querySelector<HTMLInputElement>("[data-volume]")!.value = String(
      state.volume,
    );
  });
};

const renderModes = (view: HTMLElement) => {
  view.dataset.loop = state.loop;
  view.dataset.shuffle = String(state.shuffle);
  view
    .querySelector("[data-shuffle-toggle]")!
    .setAttribute("aria-pressed", String(state.shuffle));

  const button = view.querySelector<HTMLElement>("[data-loop-toggle]")!;
  const { labelOff = "", labelAll = "", labelOne = "" } = button.dataset;
  const label = { off: labelOff, all: labelAll, one: labelOne }[state.loop];
  button.title = label;
  button.setAttribute("aria-label", label);
};

const renderList = (view: HTMLElement) => {
  view.querySelector<HTMLSelectElement>("[data-album]")!.value = String(
    state.album,
  );
  const list = view.querySelector<HTMLElement>("[data-list]")!;
  if (list.dataset.shown !== String(state.album)) {
    const template = view.querySelector<HTMLTemplateElement>(
      "[data-track-template]",
    )!;
    const { start: first, end } = albums[state.album];
    list.replaceChildren(
      ...tracks.slice(first, end).map((track, offset) => {
        const item = document.importNode(template.content, true);
        const button = item.querySelector<HTMLElement>("[data-track]")!;
        button.dataset.track = String(first + offset);
        button.title = getTooltip(track);
        button.querySelector(".music-name")!.textContent = track.title;
        button.querySelector(".music-tag")!.textContent = getTag(track);
        button.querySelector("small span")!.textContent = track.english ?? "";
        return item;
      }),
    );
    list.dataset.shown = String(state.album);
    list.scrollTop = 0;
  }
  list.querySelectorAll<HTMLElement>("[data-track]").forEach((button) => {
    if (button.dataset.track === String(state.index))
      button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
};

const render = () => {
  updateDockPlace();
  const track = tracks[state.index];

  getViews().forEach((view) => {
    view.dataset.open = String(state.open);
    view.dataset.status = state.status;
    view.dataset.source = getSourceType(track);
    const toggle = view.querySelector<HTMLElement>("[data-toggle]")!;
    const { expandLabel = "", collapseLabel = "" } = toggle.dataset;
    toggle.title = state.open ? collapseLabel : expandLabel;
    toggle.setAttribute("aria-expanded", String(state.open));

    const {
      idleLabel = "",
      adLabel = "",
      playLabel = "",
      pauseLabel = "",
    } = view.dataset;
    view.querySelector("[data-header-title]")!.textContent =
      state.status === "idle" ? idleLabel : getName(track);
    // YouTube 禁止蓋住影片，廣告提示只能放在影片外面
    view.querySelector("[data-header-subtitle]")!.textContent =
      { idle: "", ad: adLabel }[state.status as string] ?? getSubtitle(track);
    view.querySelector<HTMLElement>("[data-info]")!.title = getTooltip(track);
    view.querySelector("[data-title]")!.textContent = track.title;
    view.querySelector("[data-title-tag]")!.textContent = getTag(track);
    view.querySelector("[data-artist]")!.textContent = track.artist;
    view
      .querySelectorAll("[data-play]")
      .forEach((button) =>
        button.setAttribute("aria-label", isActive() ? pauseLabel : playLabel),
      );
    renderModes(view);
    renderList(view);
  });
  if (dock) {
    dock.hidden = !state.docked;
    // 小視窗在 body 外面，繼承不到網站字體
    dock.style.fontFamily = window.getComputedStyle(document.body).fontFamily;
    dock.querySelector("[data-dock-title]")!.textContent = getName(track);
  }
  renderVolume();
  renderProgress();
};

// 曲目多到要捲動時，讓目前這首留在看得到的位置。只捲清單，不影響整個頁面
const revealCurrentTrack = () => {
  getViews().forEach((view) => {
    const current = view.querySelector<HTMLElement>(
      "[data-track][aria-current]",
    );
    const list = current?.closest("ol");
    if (!current || !list) return;
    list.scrollTop +=
      current.getBoundingClientRect().top - list.getBoundingClientRect().top;
  });
};

/* ---------- 影片畫面 ---------- */

// 換位置時 iframe 通常會重新載入；moveBefore 可以保留播放狀態
type MovableParent = Element & {
  moveBefore?: (node: Node, child: Node | null) => void;
};

const moveStage = (parent: MovableParent, canResume = true) => {
  if (!stage || stage.parentNode === parent) return;
  if (stage.isConnected && parent.moveBefore) {
    parent.moveBefore(stage, null);
    return;
  }

  // 舊瀏覽器沒有 moveBefore：重建播放器，從剛才的位置接著播
  const shouldResume =
    canResume && source !== null && sourceType === "youtube" && isActive();
  if (sourceType === "youtube") {
    if (source) state.time = source.getTime();
    dropSource();
  }
  parent.append(stage);
  if (shouldResume) start(state.time);
};

const placeStage = (canResume = true) => {
  // 隱藏中的面板沒有版面，畫面要放在看得到的那一份
  const view = getViews().find((el) => el.getClientRects().length > 0);
  const slot = state.docked
    ? dock?.querySelector("[data-dock-slot]")
    : view?.querySelector("[data-stage-slot]");
  if (slot) moveStage(slot, canResume);
};

// 播放前先確定影片有地方顯示：面板收合時，電腦用小視窗，手機放不下就展開面板
const revealStage = (type: SourceType) => {
  if (!needsStage(type)) state.docked = false;
  else if (!state.open) {
    if (desktopQuery.matches) state.docked = true;
    else state.open = true;
  }
  render(); // 先讓小視窗顯示出來，再把影片放進去
  placeStage(false);
};

/* ---------- 播放 ---------- */

const dropSource = () => {
  source?.destroy();
  source = null;
  sourceType = null;
};

const setStatus = (status: Status) => {
  state.status = status;
  // 廣告中按暫停時維持靜音，其他狀態代表廣告已經結束
  if (status !== "paused") state.adMuted = status === "ad";
  source?.setMuted(isMuted());
  if (status === "playing") failedInARow = 0;
  render();
};

const start = (startAt = 0) => {
  const track = tracks[state.index];
  const type = getSourceType(track);
  state.album = getAlbumOf(state.index);

  revealStage(type);
  if (sourceType !== type) {
    dropSource();
    source = createSource(type, stage!, {
      onState: setStatus,
      onEnded: () => {
        if (state.loop === "one") start();
        else if (state.loop === "off" && isLastInQueue()) {
          startNewRound(); // 下次按播放時從頭開始
          stop("idle");
        } else step(1);
      },
      onError: () => {
        failedInARow += 1;
        // 影片下架或地區限制時跳下一首；全部都失敗就停下來，避免無限循環
        const isFinished = state.loop === "off" && isLastInQueue();
        if (failedInARow < queue.length && !isFinished) step(1);
        else {
          failedInARow = 0;
          stop("error");
        }
      },
    });
    sourceType = type;
  }

  state.time = startAt;
  state.duration = 0;
  source!.setVolume(state.volume);
  source!.setMuted(isMuted());
  source!.load(track, startAt);
  render();
  revealCurrentTrack();
};

const stop = (status: Status) => {
  state.time = 0;
  state.docked = false;
  dropSource();
  setStatus(status);
};

// 只在同一部作品裡切歌，頭尾相接
const step = (offset: number) => {
  const next = queue.indexOf(state.index) + offset;
  if (next >= queue.length) startNewRound();
  else state.index = queue.at(next)!; // -1 會取到最後一首
  start();
};

const playTrack = (index: number) => {
  const isSameAlbum = getAlbumOf(index) === getAlbumOf(state.index);
  if (state.shuffle && source && isSameAlbum) {
    // 插到目前這首的後面，順序裡還沒播的歌才不會被跳過
    queue.splice(queue.indexOf(index), 1);
    queue.splice(queue.indexOf(state.index) + 1, 0, index);
    state.index = index;
  } else {
    state.index = index;
    buildQueue();
  }
  start();
};

const toggleShuffle = () => {
  state.shuffle = !state.shuffle;
  // 單曲循環時隨機沒有作用，兩者不能同時開啟，以後按的為準
  if (state.shuffle && state.loop === "one") state.loop = "off";
  buildQueue();
  render();
};

const cycleLoop = () => {
  // 隨機播放時跳過單曲循環
  const modes = LOOP_MODES.filter((mode) => !state.shuffle || mode !== "one");
  state.loop = modes[(modes.indexOf(state.loop) + 1) % modes.length];
  render();
};

const togglePlay = () => {
  if (source && isActive()) return source.pause();
  if (sourceType) revealStage(sourceType);
  // 舊瀏覽器移動影片時會移除 source，這時要從剛才的位置重新載入
  if (source) source.play();
  else start(state.time);
};

const isStageActive = () =>
  isActive() && sourceType !== null && needsStage(sourceType);

// 影片看不到時，需要畫面的音源要跟著暫停
const pauseIfHidden = () => {
  if (isStageActive()) source?.pause();
};

const setOpen = (open: boolean) => {
  closeVolume();
  state.open = open;
  state.docked = !open && desktopQuery.matches && isStageActive();
  if (!open && !state.docked) pauseIfHidden();
  render();
  placeStage();
};

const closeDock = () => {
  source?.pause();
  state.docked = false;
  render();
  // 影片留在隱藏的小視窗裡，按播放就能從同一個位置接著播
};

/* ---------- 手機版的直立音量條 ---------- */

const setVolumeOpen = (view: HTMLElement, open: boolean) => {
  view.dataset.volumeOpen = String(open);
  view
    .querySelector("[data-volume-toggle]")!
    .setAttribute("aria-expanded", String(open));
};

const closeVolume = () =>
  getViews()
    .filter((view) => view.dataset.volumeOpen === "true")
    .forEach((view) => setVolumeOpen(view, false));

/* ---------- 音量 ---------- */

const applyVolume = () => {
  source?.setVolume(state.volume);
  source?.setMuted(isMuted());
  renderVolume();
};

const toggleMute = () => {
  if (isSilent()) {
    state.muted = false;
    state.adMuted = false;
    // 音量是 0 的話，解除靜音也沒有聲音，改回預設音量
    state.volume ||= Number(getViews()[0].dataset.initialVolume);
  } else state.muted = true;
  applyVolume();
};

const bindVolume = (view: HTMLElement) => {
  const box = view.querySelector<HTMLElement>("[data-volume-box]")!;
  const toggle = view.querySelector<HTMLElement>("[data-volume-toggle]")!;
  const input = view.querySelector<HTMLInputElement>("[data-volume]")!;

  input.addEventListener("input", () => {
    state.volume = input.valueAsNumber;
    state.muted = false; // 調整音量就代表想聽到聲音
    applyVolume();
  });

  // 電腦版的音量條一直都在，按喇叭就是靜音
  if (!view.closest("#mobile-nav")) {
    toggle.addEventListener("click", toggleMute);
    return;
  }

  // 滑鼠移上去就展開；觸控沒有 hover，改成點一下展開。
  // 展開之後再點喇叭是靜音，點其他地方才會收起
  setVolumeOpen(view, false);
  box.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setVolumeOpen(view, true);
  });
  box.addEventListener("pointerleave", (event) => {
    // 拖曳途中滑出去不算離開
    if (event.pointerType === "mouse" && !event.buttons)
      setVolumeOpen(view, false);
  });
  toggle.addEventListener("click", () => {
    if (view.dataset.volumeOpen === "true") toggleMute();
    else setVolumeOpen(view, true);
  });
  box.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || view.dataset.volumeOpen !== "true") return;
    toggle.focus();
    setVolumeOpen(view, false);
  });
};

/* ---------- 綁定面板 ---------- */

const bindView = (view: HTMLElement) => {
  if (view.dataset.bound) return;
  view.dataset.bound = "true";

  // 面板展開或收合完，側欄高度才會確定
  view.addEventListener("transitionend", (event) => {
    if (event.propertyName === "grid-template-rows") updateDockPlace(true);
  });

  const on = (
    selector: string,
    name: string,
    handler: (event: Event) => void,
  ) =>
    view
      .querySelectorAll(selector)
      .forEach((element) => element.addEventListener(name, handler));

  on("[data-toggle]", "click", () => setOpen(!state.open));
  on("[data-play]", "click", togglePlay);
  on("[data-placeholder]", "click", togglePlay);
  on("[data-prev]", "click", () => step(-1));
  on("[data-next]", "click", () => step(1));
  on("[data-shuffle-toggle]", "click", toggleShuffle);
  on("[data-loop-toggle]", "click", cycleLoop);
  bindVolume(view);

  on("[data-list]", "click", (event) => {
    const button = (event.target as Element).closest<HTMLElement>(
      "[data-track]",
    );
    if (!button) return;
    const index = Number(button.dataset.track);
    if (index === state.index && source) return togglePlay();
    playTrack(index);
  });

  // 只換清單，不影響正在播放的歌
  const album = view.querySelector<HTMLSelectElement>("[data-album]")!;
  album.addEventListener("change", () => {
    state.album = Number(album.value);
    render();
    revealCurrentTrack();
  });

  const seek = view.querySelector<HTMLInputElement>("[data-seek]")!;
  seek.addEventListener("input", () => {
    isSeeking = true;
    view.querySelector("[data-time]")!.textContent = formatTime(
      seek.valueAsNumber,
    );
  });
  seek.addEventListener("change", () => {
    isSeeking = false;
    state.time = seek.valueAsNumber;
    source?.seek(state.time);
    renderProgress();
  });
};

// 放在 body 外面，換頁時小視窗和裡面的影片都不會被動到
const createDock = () => {
  const template = document.querySelector<HTMLTemplateElement>(
    "[data-music-dock-template]",
  );
  const element = template?.content.querySelector("aside");
  if (!element) return;
  dock = document.importNode(element, true);
  dock.querySelector("[data-dock-close]")!.addEventListener("click", closeDock);
  document.documentElement.append(dock);
};

const bindPage = () => {
  const views = getViews();
  if (!views.length) return;

  // 設定只在第一次進站時讀取
  if (!tracks.length) {
    const data = document.querySelector<HTMLElement>(
      "[data-music-dock-template]",
    )!.dataset.albums!;
    (JSON.parse(data) as PlayerAlbum[]).forEach((album) => {
      const first = tracks.length;
      tracks.push(
        ...album.tracks.map((track) => ({ source: album.source, ...track })),
      );
      albums.push({ start: first, end: tracks.length });
    });
    buildQueue();
    state.loop = views[0].dataset.loop as LoopMode;
    state.volume = Number(views[0].dataset.initialVolume);
  }
  if (!stage) {
    stage = document.createElement("div");
    stage.className = "music-stage";
  }

  if (!dock) createDock();

  views.forEach(bindView);
  placeStage();
  render();
  revealCurrentTrack();

  // 手機選單關閉後同樣看不到影片
  drawerObserver?.disconnect();
  drawerObserver = new MutationObserver(() => {
    if (
      stage?.closest("#mobile-nav") &&
      !document.body.classList.contains("mobile-nav-on")
    )
      pauseIfHidden();
  });
  drawerObserver.observe(document.body, { attributeFilter: ["class"] });
};

export const initMusicPlayer = () => {
  document.addEventListener("astro:page-load", bindPage);

  // 換頁會換掉整個 body，先把影片移到 body 外面避難，換完再放回新的面板
  document.addEventListener("astro:before-swap", (event) => {
    const swap = event.swap;
    event.swap = () => {
      const isInBody = stage && document.body.contains(stage);
      if (isInBody && (document.documentElement as MovableParent).moveBefore)
        moveStage(document.documentElement);
      swap();
      bindPage();
    };
  });

  document.addEventListener("pointerdown", (event) => {
    if (!(event.target as Element).closest("[data-volume-box]")) closeVolume();
  });

  // 視窗寬度跨過斷點時，看得到的面板會換一份
  desktopQuery.addEventListener("change", () => {
    if (!stage) return;
    if (!desktopQuery.matches) {
      state.docked = false;
      pauseIfHidden();
    }
    render();
    placeStage();
  });

  let frame = 0;
  const schedulePlace = (remeasure: boolean) => {
    if (!state.docked) return;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => updateDockPlace(remeasure));
  };
  window.addEventListener("scroll", () => schedulePlace(false), {
    passive: true,
  });
  window.addEventListener("resize", () => schedulePlace(true));

  window.setInterval(() => {
    if (!source || state.status !== "playing") return;
    state.time = source.getTime();
    state.duration = source.getDuration();
    renderProgress();
  }, PROGRESS_INTERVAL_MS);
};
