
// ===== 基本設定 =====

let minNumber = 1;
let maxNumber = 100;

let drawnNumbers = [];
let isDrawing = false;

let rouletteTimer = null;
let pendingNumber = null;
let goldTimer = null;

const STORAGE_KEY = "moriyamaLottery2027";


// ===== HTML要素 =====

const settingScreen = document.getElementById("setting-screen");
const lotteryScreen = document.getElementById("lottery-screen");

const minInput = document.getElementById("min-number");
const maxInput = document.getElementById("max-number");
const rouletteToggle = document.getElementById("roulette-toggle");

const startButton = document.getElementById("start-button");
const backButton = document.getElementById("back-button");
const drawButton = document.getElementById("draw-button");
const resetButton = document.getElementById("reset-button");

const resultNumber = document.getElementById("result-number");
const drawMessage = document.getElementById("draw-message");
const historyExpandButton = document.getElementById("history-expand-button");
const historyCloseButton = document.getElementById("history-close-button");
const historyModal = document.getElementById("history-modal");

// ===== データ保存 =====

function saveData() {
  const data = {
    minNumber,
    maxNumber,
    drawnNumbers,
    lastNumber: drawnNumbers.length > 0
      ? drawnNumbers[drawnNumbers.length - 1]
      : null
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}


// ===== データ読み込み =====

function loadData() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) return;

  try {
    const data = JSON.parse(savedData);

    if (
      !Number.isSafeInteger(data.minNumber) ||
      !Number.isSafeInteger(data.maxNumber) ||
      !Array.isArray(data.drawnNumbers) ||
      data.minNumber > data.maxNumber
    ) {
      return;
    }

    minNumber = data.minNumber;
    maxNumber = data.maxNumber;
    drawnNumbers = data.drawnNumbers;

    minInput.value = minNumber;
    maxInput.value = maxNumber;

    settingScreen.classList.add("hidden");
    lotteryScreen.classList.remove("hidden");

    resultNumber.textContent =
      data.lastNumber !== null ? data.lastNumber : "?";

    updateHistory();

    if (drawnNumbers.length >= maxNumber - minNumber + 1) {
      drawMessage.textContent = "すべての番号の抽選が終了しました！";
      drawButton.disabled = true;
    } else if (drawnNumbers.length > 0) {
      drawMessage.textContent = "前回の抽選結果を復元しました！";
      drawButton.textContent = "次の抽選へ";
    }

  } catch (error) {
    console.error("保存データの読み込みに失敗しました。", error);
  }
}


// ===== 画面切り替え =====

startButton.addEventListener("click", () => {

  const newMin = Number(minInput.value);
  const newMax = Number(maxInput.value);

  if (
    minInput.value === "" ||
    maxInput.value === "" ||
    !Number.isSafeInteger(newMin) ||
    !Number.isSafeInteger(newMax)
  ) {
    alert("整数を入力してください！");
    return;
  }

  if (newMin > newMax) {
    alert("最小値と最大値を正しく設定してください！");
    return;
  }

  if (newMax - newMin > 1000000) {
    alert("抽選範囲が大きすぎます。範囲を小さくしてください。");
    return;
  }

  if (drawnNumbers.length > 0) {
    const answer = confirm("現在の抽選結果をリセットして、新しく始めますか？");
    if (!answer) return;
  }

  minNumber = newMin;
  maxNumber = newMax;
  drawnNumbers = [];

  resultNumber.textContent = "?";
  resultNumber.classList.remove("gold");

  drawMessage.textContent = "準備ができたら抽選ボタンを押してください！";

  updateHistory();
  saveData();

  settingScreen.classList.add("hidden");
  lotteryScreen.classList.remove("hidden");

  drawButton.disabled = false;
  drawButton.textContent = "抽選スタート！";
});


// ===== 設定画面に戻る =====

backButton.addEventListener("click", () => {

  if (isDrawing) return;

  settingScreen.classList.remove("hidden");
  lotteryScreen.classList.add("hidden");

});


// ===== 抽選機能 =====

drawButton.addEventListener("click", () => {

  // 抽選中ならストップする
  if (isDrawing) {

    if (pendingNumber !== null) {
      clearInterval(rouletteTimer);
      clearTimeout(rouletteTimer);
      finishDrawing(pendingNumber);
    }

    return;
  }

  // 抽選可能な番号を取得
  const remainingNumbers = [];

  for (let i = minNumber; i <= maxNumber; i++) {
    if (!drawnNumbers.includes(i)) {
      remainingNumbers.push(i);
    }
  }

  if (remainingNumbers.length === 0) {
    drawMessage.textContent = "すべての番号が抽選されました！";
    drawButton.disabled = true;
    return;
  }

  // 当選番号を決定
  const randomIndex = Math.floor(Math.random() * remainingNumbers.length);
  pendingNumber = remainingNumbers[randomIndex];

  isDrawing = true;

  // 前回の金色演出を解除
  clearTimeout(goldTimer);
  resultNumber.classList.remove("gold");

  backButton.disabled = true;
  drawMessage.textContent = "数字が回っています！";

  if (rouletteToggle.checked) {

    drawButton.disabled = false;
    drawButton.textContent = "ストップ！";

    rouletteEffect();

  } else {

    drawButton.disabled = true;
    drawButton.textContent = "抽選中...";

    rouletteTimer = setTimeout(() => {
      finishDrawing(pendingNumber);
    }, 300);

  }

});


// ===== ルーレット演出 =====

function rouletteEffect() {

  rouletteTimer = setInterval(() => {

    const temporaryNumber =
      Math.floor(Math.random() * (maxNumber - minNumber + 1)) + minNumber;

    resultNumber.textContent = temporaryNumber;

  }, 65);

}


// ===== 当選番号の確定 =====

function finishDrawing(selectedNumber) {

  clearInterval(rouletteTimer);
  clearTimeout(rouletteTimer);

  drawnNumbers.push(selectedNumber);

  // 番号を金色で表示
  resultNumber.classList.add("gold");
  resultNumber.textContent = selectedNumber;

  // 少し時間をおいて紫色に戻す
  goldTimer = setTimeout(() => {
    resultNumber.classList.remove("gold");
  }, 800);

  drawMessage.textContent = "🎉 おめでとうございます！！ 🎉";

  updateHistory();
  saveData();

  isDrawing = false;
  pendingNumber = null;

  drawButton.disabled = false;
  drawButton.textContent = "次の抽選へ";

  backButton.disabled = false;

  if (drawnNumbers.length >= maxNumber - minNumber + 1) {

    drawMessage.textContent = "🎊 すべての番号の抽選が終了しました！";
    drawButton.disabled = true;

  }

}


// ===== 当選履歴 =====

function updateHistory() {

  const historyList = document.getElementById("history-list");

  document.getElementById("history-count").textContent =
    `当選者数：${drawnNumbers.length}人`;

  historyList.innerHTML = "";

  if (drawnNumbers.length === 0) {

    historyList.innerHTML =
      '<p class="empty-message">まだ当選番号はありません。</p>';

    return;
  }

  drawnNumbers.forEach((number) => {

    const item = document.createElement("div");

    item.className = "history-number";
    item.textContent = number;

    historyList.appendChild(item);

  });

}


// ===== リセット機能 =====

resetButton.addEventListener("click", () => {

  if (isDrawing) return;

  const confirmReset =
    confirm("抽選結果をすべてリセットしますか？");

  if (!confirmReset) return;

  drawnNumbers = [];

  clearTimeout(goldTimer);
  resultNumber.classList.remove("gold");

  resultNumber.textContent = "?";

  drawMessage.textContent =
    "準備ができたら抽選ボタンを押してください！";

  updateHistory();
  saveData();

  drawButton.disabled = false;
  drawButton.textContent = "抽選スタート！";

});


// ===== 起動時の処理 =====

loadData();
// ===== 当選番号一覧の拡大表示 =====

historyExpandButton.addEventListener("click", () => {

  const modalList = document.getElementById("modal-history-list");

  modalList.innerHTML = "";

  document.getElementById("modal-history-count").textContent =
    `当選者数：${drawnNumbers.length}人`;

  if (drawnNumbers.length === 0) {
    modalList.innerHTML =
      '<p class="empty-message">まだ当選番号はありません。</p>';
  } else {
    drawnNumbers.forEach((number) => {
      const item = document.createElement("div");
      item.className = "history-number";
      item.textContent = number;
      modalList.appendChild(item);
    });
  }

  historyModal.classList.remove("hidden");

});

historyCloseButton.addEventListener("click", () => {
  historyModal.classList.add("hidden");
});