const suits = ["♠", "♥", "♦", "♣"];
const ranks = [
  { label: "A", value: 11 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 10 },
  { label: "Q", value: 10 },
  { label: "K", value: 10 },
];

const state = {
  deck: [],
  playerHand: [],
  dealerHand: [],
  roundActive: false,
  playerStood: false,
  score: { wins: 0, losses: 0, pushes: 0 },
};

const els = {
  dealerHand: document.getElementById("dealer-hand"),
  playerHand: document.getElementById("player-hand"),
  dealerTotal: document.getElementById("dealer-total"),
  playerTotal: document.getElementById("player-total"),
  status: document.getElementById("status"),
  dealBtn: document.getElementById("deal-btn"),
  hitBtn: document.getElementById("hit-btn"),
  standBtn: document.getElementById("stand-btn"),
  resetBtn: document.getElementById("reset-btn"),
  wins: document.getElementById("wins"),
  losses: document.getElementById("losses"),
  pushes: document.getElementById("pushes"),
};

function createDeck() {
  const deck = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ suit, rank: rank.label, value: rank.value });
    }
  }

  return deck.sort(() => Math.random() - 0.5);
}

function drawCard() {
  if (state.deck.length === 0) {
    state.deck = createDeck();
  }

  return state.deck.pop();
}

function handValue(hand) {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    total += card.value;
    if (card.rank === "A") {
      aces += 1;
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function renderCard(card, hidden = false) {
  const cardEl = document.createElement("div");
  cardEl.className = "card";

  if (hidden) {
    cardEl.classList.add("back");
    return cardEl;
  }

  if (card.suit === "♥" || card.suit === "♦") {
    cardEl.classList.add("red");
  }

  const rankEl = document.createElement("span");
  rankEl.className = "rank";
  rankEl.textContent = card.rank;

  const suitEl = document.createElement("span");
  suitEl.className = "suit";
  suitEl.textContent = card.suit;

  cardEl.append(rankEl, suitEl);
  return cardEl;
}

function setStatus(message, tone = "") {
  els.status.textContent = message;
  els.status.className = `status ${tone}`.trim();
}

function updateTotals() {
  els.playerTotal.textContent = `Total: ${handValue(state.playerHand)}`;

  if (state.roundActive && !state.playerStood && state.dealerHand.length > 0) {
    const visibleTotal = handValue(state.dealerHand.slice(1));
    els.dealerTotal.textContent = `Total: ? + ${visibleTotal}`;
    return;
  }

  els.dealerTotal.textContent = `Total: ${handValue(state.dealerHand)}`;
}

function updateScoreboard() {
  els.wins.textContent = String(state.score.wins);
  els.losses.textContent = String(state.score.losses);
  els.pushes.textContent = String(state.score.pushes);
}

function renderHands(showDealerHole = false) {
  els.playerHand.replaceChildren();
  els.dealerHand.replaceChildren();

  for (const card of state.playerHand) {
    els.playerHand.appendChild(renderCard(card));
  }

  state.dealerHand.forEach((card, index) => {
    const hidden = index === 0 && !showDealerHole;
    els.dealerHand.appendChild(renderCard(card, hidden));
  });

  updateTotals();
}

function setControls({ deal = true, hit = false, stand = false, reset = true }) {
  els.dealBtn.disabled = !deal;
  els.hitBtn.disabled = !hit;
  els.standBtn.disabled = !stand;
  els.resetBtn.disabled = !reset;
}

function startRound() {
  state.deck = createDeck();
  state.playerHand = [drawCard(), drawCard()];
  state.dealerHand = [drawCard(), drawCard()];
  state.roundActive = true;
  state.playerStood = false;

  renderHands(false);
  setControls({ deal: false, hit: true, stand: true, reset: true });

  const playerTotal = handValue(state.playerHand);
  const dealerUpcard = state.dealerHand[1];
  setStatus(
    `You have ${playerTotal}. Dealer shows ${dealerUpcard.rank}${dealerUpcard.suit}.`,
  );

  if (playerTotal === 21) {
    finishRound();
  }
}

function finishRound() {
  state.roundActive = false;
  state.playerStood = true;
  renderHands(true);
  setControls({ deal: true, hit: false, stand: false, reset: true });

  const playerTotal = handValue(state.playerHand);
  const dealerTotal = handValue(state.dealerHand);

  if (playerTotal > 21) {
    state.score.losses += 1;
    updateScoreboard();
    setStatus(`Bust. You lose with ${playerTotal}.`, "loss");
    return;
  }

  if (dealerTotal > 21) {
    state.score.wins += 1;
    updateScoreboard();
    setStatus(`Dealer busts with ${dealerTotal}. You win.`, "win");
    return;
  }

  if (playerTotal > dealerTotal) {
    state.score.wins += 1;
    updateScoreboard();
    setStatus(`You win ${playerTotal} to ${dealerTotal}.`, "win");
    return;
  }

  if (dealerTotal > playerTotal) {
    state.score.losses += 1;
    updateScoreboard();
    setStatus(`Dealer wins ${dealerTotal} to ${playerTotal}.`, "loss");
    return;
  }

  state.score.pushes += 1;
  updateScoreboard();
  setStatus(`Push at ${playerTotal}.`, "");
}

function playerHit() {
  if (!state.roundActive) {
    return;
  }

  state.playerHand.push(drawCard());
  renderHands(false);

  const playerTotal = handValue(state.playerHand);
  if (playerTotal > 21) {
    finishRound();
    return;
  }

  setStatus(`You drew a card. Your total is now ${playerTotal}.`);
}

function dealerPlayAndFinish() {
  while (handValue(state.dealerHand) < 17) {
    state.dealerHand.push(drawCard());
  }

  finishRound();
}

function playerStand() {
  if (!state.roundActive) {
    return;
  }

  state.playerStood = true;
  setStatus("Dealer plays out the hand...");
  setControls({ deal: false, hit: false, stand: false, reset: true });

  window.setTimeout(dealerPlayAndFinish, 450);
}

function resetScore() {
  state.score = { wins: 0, losses: 0, pushes: 0 };
  updateScoreboard();
  setStatus("Score reset. Press Deal to start a new round.");
}

els.dealBtn.addEventListener("click", startRound);
els.hitBtn.addEventListener("click", playerHit);
els.standBtn.addEventListener("click", playerStand);
els.resetBtn.addEventListener("click", resetScore);

state.deck = createDeck();
renderHands(true);
updateScoreboard();
setControls({ deal: true, hit: false, stand: false, reset: true });