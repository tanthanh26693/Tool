// 画像は common/img フォルダから読み込みます（インターネット不要）。
const image = {
  sushi: "common/img/sushi.jpg",
  ramen: "common/img/ramen.jpg",
  takoyaki: "common/img/takoyaki.jpg",
  okonomi: "common/img/okonomiyaki.jpg",
  tempura: "common/img/tempura.jpg",
  taiyaki: "common/img/taiyaki.jpg"
};

const rounds = [
  {
    name: "第1ラウンド", difficulty: "かんたん", reward: 1000,
    foods: [
      { name: "寿司（すし）", price: 500, img: image.sushi, q: "寿司（すし）の主な材料（おもなざいりょう）は何ですか？", a: ["ご飯と魚（さかな）", "パンと牛肉（ぎゅうにく）", "そばと野菜（やさい）", "じゃがいもとチーズ"], correct: 0, explain: "寿司は、酢飯（すめし）と魚介類（ぎょかいるい）などを使う料理です。" },
      { name: "ラーメン", price: 700, img: image.ramen, q: "ラーメンのめんは、主に何から作られますか？", a: ["小麦粉（こむぎこ）", "米粉（こめこ）だけ", "じゃがいも", "とうもろこし"], correct: 0, explain: "ラーメンのめんは、主に小麦粉から作られます。" },
      { name: "たこ焼き", price: 400, img: image.takoyaki, q: "たこ焼きの中に入っている代表的な具（ぐ）は何ですか？", a: ["えび", "たこ", "牛肉（ぎゅうにく）", "チーズだけ"], correct: 1, explain: "たこ焼きには、名前のとおりタコが入っています。" }
    ]
  },
  {
    name: "第2ラウンド", difficulty: "ふつう", reward: 1500,
    foods: [
      { name: "お好み焼き", price: 800, img: image.okonomi, q: "関西風（かんさいふう）のお好み焼きによく使われる野菜は何ですか？", a: ["キャベツ", "ほうれん草（そう）", "大根（だいこん）", "レタス"], correct: 0, explain: "関西風のお好み焼きには、刻んだキャベツを生地に混ぜます。" },
      { name: "天ぷら", price: 900, img: image.tempura, q: "天ぷらを作るとき、食材（しょくざい）につけるものは何ですか？", a: ["パン粉（こ）だけ", "衣（ころも）", "チョコレート", "ジャム"], correct: 1, explain: "天ぷらは食材に衣をつけて油で揚げる料理です。" },
      { name: "たい焼き", price: 600, img: image.taiyaki, q: "たい焼きの中に入っていることが多い甘い食べ物は何ですか？", a: ["あんこ", "みそ", "キムチ", "梅干し（うめぼし）"], correct: 0, explain: "たい焼きには、あんこが入っているものがよく知られています。" }
    ]
  },
  {
    name: "第3ラウンド", difficulty: "むずかしい", reward: 2500,
    foods: [
      { name: "寿司（すし）", price: 1000, img: image.sushi, q: "寿司に使う「酢飯（すめし）」とは、どのようなご飯ですか？", a: ["酢（す）などで味をつけたご飯", "カレーで煮たご飯", "油で揚げたご飯", "牛乳で炊いたご飯"], correct: 0, explain: "酢飯は、ご飯に合わせ酢を混ぜて作ります。" },
      { name: "ラーメン", price: 1200, img: image.ramen, q: "ラーメンのスープの味として、一般的ではないものはどれですか？", a: ["しょうゆ", "みそ", "塩（しお）", "メープルシロップ"], correct: 3, explain: "代表的な味には、しょうゆ・みそ・塩・とんこつなどがあります。" },
      { name: "お好み焼き", price: 1100, img: image.okonomi, q: "広島風（ひろしまふう）お好み焼きの特徴（とくちょう）はどれですか？", a: ["材料を重ねて焼く", "必ず冷やして食べる", "甘いあんこを入れる", "魚の刺身をのせる"], correct: 0, explain: "広島風は生地、キャベツ、具、めんなどを重ねて焼くスタイルが特徴です。" }
    ]
  }
];

const LEADERBOARD_KEY = "japaneseFoodQuiz24051Leaderboard";
const QUESTION_SECONDS = 15;
const BONUS_PER_SECOND = 100;
let money = 5000, roundIndex = 0, selectedFood = null, answered = false;
let timeLeft = QUESTION_SECONDS, timerId = null, totalBonus = 0;
const $ = id => document.getElementById(id);

function updateMoney() { $("money").textContent = "¥" + money.toLocaleString("ja-JP"); }
function showScreen(id) {
  ["startScreen", "gameScreen", "resultScreen"].forEach(x => $(x).classList.add("hidden"));
  $(id).classList.remove("hidden");
}
function stopTimer() { if (timerId !== null) clearInterval(timerId); timerId = null; }
function updateTimer() {
  $("timerNumber").textContent = timeLeft;
  $("timerBar").style.width = (timeLeft / QUESTION_SECONDS * 100) + "%";
  $("timerPanel").classList.toggle("urgent", timeLeft <= 5);
  $("luckyCat").classList.toggle("cat-urgent", timeLeft <= 5);
}
function startTimer() {
  stopTimer(); timeLeft = QUESTION_SECONDS; updateTimer();
  timerId = setInterval(() => {
    timeLeft--; updateTimer();
    if (timeLeft <= 0) {
      stopTimer();
      answerQuestion(-1, true);
    }
  }, 1000);
}
function startGame() {
  money = 5000; roundIndex = 0; selectedFood = null; answered = false; totalBonus = 0;
  updateMoney(); showScreen("gameScreen"); showRound();
}
function showRound() {
  const round = rounds[roundIndex];
  $("roundLabel").textContent = `ROUND ${roundIndex + 1}`;
  $("difficulty").textContent = `難易度（なんいど）：${round.difficulty}`;
  $("progress").textContent = `${roundIndex + 1} / ${rounds.length}`;
  $("sectionTitle").textContent = "食べ物を選ぼう！";
  $("instruction").textContent = "好きな食べ物を一つ選んでください。選ぶと代金が引かれます。";
  $("questionPanel").classList.add("hidden");
  $("foodChoices").classList.remove("hidden"); $("foodChoices").innerHTML = "";
  round.foods.forEach(food => {
    const btn = document.createElement("button"); btn.className = "food-card";
    const img = document.createElement("img"); img.src = food.img; img.alt = food.name;
    const name = document.createElement("strong"); name.textContent = food.name;
    const price = document.createElement("span"); price.textContent = `価格（かかく）：¥${food.price.toLocaleString("ja-JP")}`;
    btn.append(img, name, price); btn.addEventListener("click", () => chooseFood(food));
    $("foodChoices").appendChild(btn);
  });
}
function chooseFood(food) {
  if (money < food.price) { alert("お金が足りません。別の食べ物を選んでください。"); return; }
  selectedFood = food; money -= food.price; updateMoney();
  $("foodChoices").classList.add("hidden");
  $("sectionTitle").textContent = "クイズに挑戦（ちょうせん）！";
  $("instruction").textContent = `${food.name}を選びました。15秒以内に答えてください！`;
  $("questionPanel").classList.remove("hidden");
  $("questionRound").textContent = rounds[roundIndex].name;
  $("rewardText").textContent = `正解賞金（せいかいしょうきん）：¥${rounds[roundIndex].reward.toLocaleString("ja-JP")}`;
  $("foodImage").src = food.img; $("foodImage").alt = food.name;
  $("questionText").textContent = food.q;
  $("feedback").textContent = ""; $("feedback").className = "feedback";
  $("nextBtn").classList.add("hidden"); answered = false; $("answers").innerHTML = "";
  food.a.forEach((answer, i) => {
    const btn = document.createElement("button"); btn.className = "answer-btn";
    btn.textContent = `${String.fromCharCode(65 + i)}. ${answer}`;
    btn.addEventListener("click", () => answerQuestion(i, false)); $("answers").appendChild(btn);
  });
  startTimer();
}
function answerQuestion(index, timedOut = false) {
  if (answered) return;
  answered = true; stopTimer();
  const food = selectedFood, correct = index === food.correct;
  document.querySelectorAll(".answer-btn").forEach((btn, i) => {
    btn.disabled = true;
    if (i === food.correct) btn.classList.add("correct-answer");
    if (i === index && !correct) btn.classList.add("wrong-answer");
  });
  if (correct) {
    const reward = rounds[roundIndex].reward;
    const bonus = timeLeft * BONUS_PER_SECOND;
    money += reward + bonus; totalBonus += bonus; updateMoney();
    $("feedback").textContent = `正解（せいかい）！ +¥${reward.toLocaleString("ja-JP")} ＋ スピードボーナス ¥${bonus.toLocaleString("ja-JP")}！ ${food.explain}`;
    $("feedback").className = "feedback good";
  } else {
    $("feedback").textContent = timedOut
      ? `時間切れ（じかんぎれ）！正解は「${food.a[food.correct]}」です。${food.explain}`
      : `残念（ざんねん）！正解は「${food.a[food.correct]}」です。${food.explain}`;
    $("feedback").className = "feedback bad";
  }
  $("nextBtn").classList.remove("hidden");
  $("nextBtn").textContent = roundIndex === rounds.length - 1 ? "結果を見る" : "次のラウンドへ";
}
function nextRound() {
  roundIndex++;
  if (roundIndex >= rounds.length) {
    $("resultMessage").textContent = "3つのラウンドに挑戦しました。ランキングに名前を登録しましょう！";
    $("finalMoney").textContent = "¥" + money.toLocaleString("ja-JP");
    $("finalBonus").textContent = "¥" + totalBonus.toLocaleString("ja-JP");
    $("playerName").value = ""; $("rankMessage").textContent = "";
    renderLeaderboard(); showScreen("resultScreen");
  } else showRound();
}
function getLeaderboard() {
  try { const data = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || "[]"); return Array.isArray(data) ? data : []; }
  catch (e) { return []; }
}
function renderLeaderboard() {
  const board = getLeaderboard().sort((a,b) => b.score - a.score).slice(0,5);
  const list = $("leaderboardList"); list.innerHTML = "";
  if (!board.length) {
    const empty = document.createElement("li"); empty.className = "empty-rank"; empty.textContent = "まだランキングがありません。最初のチャンピオンになろう！"; list.appendChild(empty); return;
  }
  board.forEach((entry, i) => {
    const li = document.createElement("li");
    const medal = ["🥇", "🥈", "🥉", "4位", "5位"][i];
    const name = document.createElement("span"); name.className = "rank-name"; name.textContent = `${medal} ${entry.name}`;
    const score = document.createElement("strong"); score.textContent = `¥${Number(entry.score).toLocaleString("ja-JP")}`;
    li.append(name, score); list.appendChild(li);
  });
}
function submitScore() {
  const name = $("playerName").value.trim();
  if (!name) { $("rankMessage").textContent = "名前を入力してください。"; $("playerName").focus(); return; }
  let board = getLeaderboard().sort((a,b) => b.score - a.score).slice(0,5);
  if (board.length >= 5 && money <= board[4].score) {
    $("rankMessage").textContent = `今回はランキング入りできませんでした。5位のスコアは ¥${board[4].score.toLocaleString("ja-JP")} です。`;
    return;
  }
  board.push({ name: name.slice(0,16), score: money });
  board.sort((a,b) => b.score - a.score); board = board.slice(0,5);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board));
  $("rankMessage").textContent = "登録しました！ランキングを更新しました。";
  $("playerName").disabled = true; $("saveScoreBtn").disabled = true;
  renderLeaderboard();
}

$("startBtn").addEventListener("click", startGame);
$("nextBtn").addEventListener("click", nextRound);
$("saveScoreBtn").addEventListener("click", submitScore);
$("restartBtn").addEventListener("click", () => {
  $("playerName").disabled = false; $("saveScoreBtn").disabled = false; showScreen("startScreen");
});
updateMoney(); renderLeaderboard();
