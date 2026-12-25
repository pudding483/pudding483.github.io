import covers from "../covers";

interface Deck {
  cards: string[];
  index: number;
}

// 以每次頁面渲染的 Request 當 key：同一頁的元件共用一副牌，換頁或重新整理就換新的一副
// 用 WeakMap 是為了讓頁面渲染完後，牌組能跟著 Request 一起被回收
const decks = new WeakMap<Request, Deck>();

// Fisher-Yates 洗牌算法
function shuffleArray(array: string[]) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// 呼叫時傳入 Astro.request，同一頁抽到的封面不會重複（除非一頁要的張數超過封面總數）
export default (request: Request) => {
  if (!covers || covers.length === 0) {
    return null;
  }

  let deck = decks.get(request);
  if (!deck || deck.index >= deck.cards.length) {
    deck = { cards: shuffleArray(covers), index: 0 };
    decks.set(request, deck);
  }

  return deck.cards[deck.index++];
};
