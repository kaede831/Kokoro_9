/* -------------------------
   ステータス読み込み
------------------------- */
loadStatus();
loadInventory();

/* -------------------------
   要素取得
------------------------- */

const dayText = document.getElementById("day");

const petGauge = document.getElementById("pet-gauge-fill");

const hungerBar = document.getElementById("hunger-bar");
const loveBar = document.getElementById("love-bar");
const stressBar = document.getElementById("stress-bar");
const hpBar = document.getElementById("hp-bar");

const feedBtn = document.getElementById("food-btn");
const petBtn = document.getElementById("pet-btn");
const playBtn = document.getElementById("play-btn");
const sleepBtn = document.getElementById("sleep-btn");
const settingBtn = document.getElementById("setting-btn");
const shopBtn = document.getElementById("shop-btn");

const settingPanel = document.getElementById("setting-panel");

const volume = document.getElementById("volum");
const bgm = document.getElementById("bgm");
const se = document.getElementById("se");
const seVolumeSlider = document.getElementById("se-volum");

const inventoryBtn = document.getElementById("inventory-btn");
const inventoryPanel = document.getElementById("inventory-panel");
const inventoryList = document.getElementById("inventory-list");
const inventoryClose = document.getElementById("inventory-close");

const inventoryTabs = document.querySelectorAll(".inventory-tab");
let currentInventoryCategory = "toy";

const foodSelectPanel = document.getElementById("food-select-panel");
const foodSelectList = document.getElementById("food-select-list");
const foodSelectClose = document.getElementById("food-select-close");

const resetOpen = document.getElementById("reset-open");
const resetModal = document.getElementById("reset-modal");
const cancelReset = document.getElementById("cancel-reset");
const doReset = document.getElementById("do-reset");

// クレジット画面
const creditBtn = document.getElementById("credit");
const creditPanel = document.getElementById("credit-panel");
const creditClose = document.getElementById("credit-close");

const coinText = document.getElementById("coin");

const kokoro = document.getElementById("kokoro");
const kokoroMessage = document.getElementById("kokoro-message");

// ゲーム開始状態
let gameStarted = false;
/* -------------------------
   こころの成長
------------------------- */

let originalKokoroWidth = 0;

function updateGrowth() {
    // 元の画像サイズを記録
    if (originalKokoroWidth === 0) {
        originalKokoroWidth = kokoro.offsetWidth;
    }

    // 10日ごとに成長
    const growthSteps = Math.floor((day - 1) / 10);

    // 10日ごとに5%ずつ大きくする
    const growthSize = Math.min(
        1 + growthSteps * 0.05,
        1.5
    );

    // 元のサイズを基準に成長させる
    kokoro.style.width =
        originalKokoroWidth * growthSize + "px";
}

/* -------------------------
   バー更新
------------------------- */

function updateBars() {

    hungerBar.style.width = hunger + "%";
    loveBar.style.width = love + "%";
    stressBar.style.width = stress + "%";
    hpBar.style.width = hp + "%";

    dayText.textContent = `Day ${day}`;
}

/* -------------------------
   表情変更
------------------------- */

function updateFace() {
    if (stress >= 70) {
        kokoro.src = "img/dog_angry.png";
    } else if (hp <= 30) {
        kokoro.src = "img/dog_sad.png";
    } else if (hunger <= 30) {
        kokoro.src = "img/dog_sad.png";
    } else if (love >= 80) {
        kokoro.src = "img/dog_fun.png";
    } else {
        kokoro.src = "img/dog.png";
    }
}

/* -------------------------
BGM / SE
------------------------- */

// 共通の音量設定を読み込む
loadSoundSettings();

// 音量を反映
bgm.volume = bgmVolume / 100;
se.volume = seVolume / 100;

// スライダーに現在の音量を表示
volume.value = bgmVolume;
seVolumeSlider.value = seVolume;

// BGM音量
volume.addEventListener("input", () => {
bgmVolume = Number(volume.value);

bgm.volume = bgmVolume / 100;

saveSoundSettings();

volume.style.background =
    `linear-gradient(
        to right,
        #f3b2c1 0%,
        #f3b2c1 ${bgmVolume}%,
        #d8d3c9 ${bgmVolume}%,
        #d8d3c9 100%
    )`;
});

// 効果音量
seVolumeSlider.addEventListener("input", () => {
seVolume = Number(seVolumeSlider.value);

se.volume = seVolume / 100;

saveSoundSettings();

});

/* -------------------------
   コイン
------------------------- */

function updateCoinDisplay() {

    coinText.textContent = coin;

};

/* -------------------------
   所持品一覧を表示
------------------------- */
function renderInventory() {
    inventoryList.innerHTML = "";

    const ownedItems = itemOrder
        .map(itemId => [itemId, inventory[itemId] || 0])
        .filter(([itemId, count]) => {
            const product = shopProducts[itemId];

            if (!product) return false;

            const isFood = product.type === "food";

            // おもちゃタブ
            if (currentInventoryCategory === "toy") {
                return !isFood && count > 0;
            }

            // ご飯タブ
            if (currentInventoryCategory === "food") {
                return isFood && (count > 0 || product.unlimited);
            }

            return false;
        });

    if (ownedItems.length === 0) {
        inventoryList.innerHTML =
            "<p>まだアイテムを持っていないよ。</p>";
        return;
    }

    ownedItems.forEach(([itemId, count]) => {
        const product = shopProducts[itemId];
        const isFood = product.type === "food";

        const card = document.createElement("div");
        card.className = "item-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.className = "inventory-image";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const quantity = document.createElement("p");

        if (product.unlimited) {
            quantity.textContent = "所持数：無制限";
        } else {
            quantity.textContent = `所持数：${count}`;
        }

        card.append(image, name);

        if (isFood) {
            const recovery = document.createElement("p");
            recovery.textContent = `お腹＋${product.hunger}`;

            card.append(recovery, quantity);

        } else {
            const earnCoin = document.createElement("p");
            earnCoin.className = "earn-coin";
            earnCoin.textContent =
                `1タップで＋${product.earnCoin}コイン`;

            const useButton = document.createElement("button");
            useButton.className = "use-btn";

            useButton.textContent =
                selectedBall === itemId ? "使用中" : "使う";

            useButton.disabled = selectedBall === itemId;

            useButton.addEventListener("click", () => {
                askToSelectBall(itemId);
            });

            card.append(earnCoin, quantity, useButton);
        }

        inventoryList.appendChild(card);
    });
}
/* -------------------------
    アイテム欄のカテゴリ切り替え
------------------------- */

inventoryTabs.forEach(tab => {
    tab.addEventListener("click", () => {

        currentInventoryCategory = tab.dataset.category;

        inventoryTabs.forEach(t => {
            t.classList.remove("active");
        });

        tab.classList.add("active");

        renderInventory();
    });
});

/* -------------------------
所持品一覧の開閉
------------------------- */

inventoryBtn.addEventListener("click", () => {
renderInventory();
inventoryPanel.style.display = "block";
});

inventoryClose.addEventListener("click", () => {
inventoryPanel.style.display = "none";
});
/* -------------------------
   ボール選択確認パネル
------------------------- */

let pendingBallId = null;

const itemConfirmPanel =
    document.getElementById("item-confirm-panel");

const confirmItemImage =
    document.getElementById("confirm-item-image");

const confirmItemName =
    document.getElementById("confirm-item-name");

const confirmItemEarnCoin =
    document.getElementById("confirm-item-earn-coin");

const itemConfirmYes =
    document.getElementById("item-confirm-yes");

const itemConfirmNo =
    document.getElementById("item-confirm-no");

// 確認パネルを開く
function askToSelectBall(itemId) {
    const product = shopProducts[itemId];

    if (!product || (inventory[itemId] || 0) <= 0) {
        alert("このアイテムは持っていないよ！");
        return;
    }

    // 選択候補を保存
    pendingBallId = itemId;

    // パネルにボールの情報を表示
    confirmItemImage.src = product.image;
    confirmItemImage.alt = product.name;
    confirmItemName.textContent = product.name;
    confirmItemEarnCoin.textContent =
    `1タップで＋${product.earnCoin}コイン`;

    // パネルを表示
    itemConfirmPanel.style.display = "flex";
}

// 「選ぶ！」を押したとき
itemConfirmYes.addEventListener("click", () => {
    if (pendingBallId === null) return;

    const product = shopProducts[pendingBallId];

    if (!product || (inventory[pendingBallId] || 0) <= 0) {
        alert("このアイテムは持っていないよ！");
        itemConfirmPanel.style.display = "none";
        pendingBallId = null;
        return;
    }

    // ボールを選択
    selectedBall = pendingBallId;

    // 選択したボールを保存
    saveInventory();

    // パネルを閉じる
    itemConfirmPanel.style.display = "none";
    pendingBallId = null;

    // 所持品一覧を更新
    renderInventory();

});

// 「やめる」を押したとき
itemConfirmNo.addEventListener("click", () => {
    itemConfirmPanel.style.display = "none";
    pendingBallId = null;
});
document.querySelectorAll(".item-earn-coin").forEach(element => {
    const itemId = element.dataset.item;
    const product = shopProducts[itemId];

    if (product) {
        element.textContent =
            `1タップで+${product.earnCoin}コイン`;
    }
});
/* -------------
　初期化
------------ */
updateCoin();


/* -------------------------
    店へ行く
------------------------- */

shopBtn.addEventListener("click", () => {
    saveStatus();
    location.href = "shop.html";
})

/* -------------------------
   ご飯選択画面
------------------------- */
function renderFoodSelect() {

    foodSelectList.innerHTML = "";

    const foodIds = ["food_1", "food_2", "food_3","food_4",
        "treats_1","treats_2","treats_3","treats_4"];

    foodIds.forEach(foodId => {

        const product = shopProducts[foodId];

        if (!product) return;

        const count = inventory[foodId] || 0;

        const card = document.createElement("div");
        card.className = "food-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const recovery = document.createElement("p");
        recovery.textContent = `お腹＋${product.hunger}`;

        const quantity = document.createElement("p");
        quantity.textContent = product.unlimited
            ? "所持数：無制限"
            : `所持数：${count}`;

        const button = document.createElement("button");
        button.className = "food-use-btn";
        button.textContent = "これにする！";

        button.disabled = !product.unlimited && count <= 0;

        button.addEventListener("click", () => {

            // 選択したご飯を記録
            const selectedFood = foodId;
            // ご飯の選択画面を閉じる
            foodSelectPanel.style.display = "none";
            // 画面が閉じてから食べさせる
            setTimeout(() => {
                feedKokoro(selectedFood);
          }, 300);
        });
        card.append(
            image,
            name,
            recovery,
            quantity,
            button
        );
        foodSelectList.appendChild(card);
    });
}

/* -------------------------
   こころにご飯を食べさせる
------------------------- */
function feedKokoro(foodId) {

    const product = shopProducts[foodId];

    if (!product) return;

    // 無制限ではないご飯は所持数を確認
    if (!product.unlimited) {

        if ((inventory[foodId] || 0) <= 0) {
            alert("このご飯は持っていないよ！");
            return;
        }

        // ご飯を1個消費
        inventory[foodId]--;
    }

    // お腹を回復
    hunger += product.hunger;
    hunger = Math.min(hunger, 100);
    // おやつをあげたとき、なつき度を回復
    if (product.affection) {
        love += product.affection;
        love = Math.min(love, 100);
    }
    // 既存のご飯効果も維持
    hp += 3;
    hp = Math.min(hp, 100);

    stress -= 3;
    stress = Math.max(stress, 0);

    // 食べるアニメーション
    kokoro.classList.add("bounce");

    setTimeout(() => {
        kokoro.classList.remove("bounce");
    }, 300);

    // 効果音
    se.currentTime = 0;
    se.play();

    // 保存
    saveStatus();
    saveInventory();

    // 画面更新
    updateBars();
    updateFace();
    checkMaxStatus("hunger");
    checkMaxStatus("love");
    // ご飯選択画面と所持品を更新
    renderFoodSelect();
    renderInventory();
}
/* -------------------------
   ごはん
------------------------- */

feedBtn.addEventListener("click", () => {
    renderFoodSelect();
    foodSelectPanel.style.display = "block";
});
foodSelectClose.addEventListener("click", () => {

    foodSelectPanel.style.display = "none";

});

/* -------------------------
   なでる
------------------------- */

let petMode = false;
let petTimer = 0;
let petCountdown = null;
let isPetting = false;

petBtn.addEventListener("click", () => {

    document.body.style.cursor = 'url("../img/hand.png"), auto';

    petMode = true;

    se.currentTime = 0;
    se.play();

    let timeLeft = 5;

    petGauge.style.width = "100%";

    if (petCountdown) {
        clearInterval(petCountdown);
    }

    petCountdown = setInterval(() => {

        timeLeft--;

        petGauge.style.width =
            (timeLeft / 5) * 100 + "%";

        if (timeLeft <= 0) {

            clearInterval(petCountdown);

            petMode = false;

            petGauge.style.width = "0%";

            document.body.style.cursor = "default";

        }

    }, 1000);

});


function petKokoro() {

    if (!petMode) {
        return;
    }

    const now = Date.now();

    if (now - petTimer < 300) {
        return;
    }

    petTimer = now;

    love += 2;

    if (love > 100) {
        love = 100;
    }

    stress -= 2;

    if (stress < 0) {
        stress = 0;
    }

    kokoro.classList.add("happy");

    setTimeout(() => {
        kokoro.classList.remove("happy");
    }, 200);

    saveStatus();
    updateBars();
    updateFace();
    checkMaxStatus("love");

};
/* =========================
   なでる操作
========================= */

// こころを押したとき
kokoro.addEventListener("pointerdown", (e) => {

    if (!petMode) return;

    e.preventDefault();

    isPetting = true;

    petKokoro();

});

// 押したまま動かしたとき
kokoro.addEventListener("pointermove", (e) => {

    if (!petMode || !isPetting) return;

    e.preventDefault();

    petKokoro();

});

// マウスや指を離したとき
window.addEventListener("pointerup", () => {

    isPetting = false;

});

// 操作がキャンセルされたとき
window.addEventListener("pointercancel", () => {

    isPetting = false;

});

/* -------------------------
   あそぶ
------------------------- */

playBtn.addEventListener("click", () => {

    // 現在の状態を保存
    saveStatus();

    // ゲーム内時間を一時停止
    gameStarted = false;

    // なでる処理も停止
    petMode = false;

    if (petCountdown) {
        clearInterval(petCountdown);
        petCountdown = null;
    }

    document.body.style.cursor = "default";

    // ミニゲームから戻ることを記録
    sessionStorage.setItem("returnFromPlay", "true");

    se.currentTime = 0;
    se.play();

    setTimeout(() => {
        location.href = "play.html";
    }, 150);

});

/* -------------------------
   ねる
------------------------- */

sleepBtn.addEventListener("click", () => {

    hp += 20;

    if (hp > 100) {
        hp = 100;
    }

    hunger -= 5;

    if (hunger < 0) {
        hunger = 0;
    }

    stress -= 10;

    if (stress < 0) {
        stress = 0;
    }

    se.currentTime = 0;
    se.play();

    saveStatus();
    updateBars();
    updateFace();

});
// シャワー画面へ移動
const showerBtn = document.getElementById("shower-btn");

if (showerBtn) {
    showerBtn.addEventListener("click", () => {
        saveStatus();
        saveInventory();
        location.href = "shower.html";
    });
}
/* ----------------
こころのセリフ
--------------- */
let messageTimer;

// セリフを表示する関数
function showKokoroMessage(message) {
    if (!kokoroMessage) return;

    const messageArea = kokoroMessage.parentElement;

    const newMessage = document.createElement("div");

    newMessage.className = "kokoro-message-item";
    newMessage.textContent = message;

    // 連続表示時に少しずつ下へずらす
    const activeMessages =
        messageArea.querySelectorAll(".kokoro-message-item").length;

    newMessage.style.bottom =
        (130 - activeMessages * 20) + "px";

    messageArea.appendChild(newMessage);

    setTimeout(() => {
        newMessage.remove();
    }, 2500);
}
// MAX時のセリフ
function checkMaxStatus(forceKey = null) {

    const statusList = {
        hunger: hunger,
        love: love,
        stress: stress
    };

    const messages = {
        hunger: "おなかいっぱい！",
        love: "♥",
        stress: "💢"
    };

    for (const key in statusList) {
        const isMax = statusList[key] >= 100;

        // MAXになった瞬間、またはMAX状態で対応する操作をしたとき
        if (isMax && (!previousMaxStatus[key] || forceKey === key)) {
            showKokoroMessage(messages[key]);
        }

        previousMaxStatus[key] = isMax;
    }
}
/* -------------------------
   設定
------------------------- */

settingBtn.addEventListener("click", () => {

    if (settingPanel.style.display === "block") {

        settingPanel.style.display = "none";

    } else {

        settingPanel.style.display = "block";

    }

});

/* -------------------------
   リセットモーダル
------------------------- */

resetOpen.addEventListener("click", () => {

    resetModal.style.display = "flex";

});


cancelReset.addEventListener("click", () => {

    resetModal.style.display = "none";

});


doReset.addEventListener("click", () => {
    // ゲームデータをリセット
    resetStatus();
    loadStatus();

    // 犬の名前を初期状態に戻す
    dogName = "こころ";
    dogNameInput.value = "こころ";
    updateDogName();

    // ゲーム状態を初期化
    gameStarted = false;
    sessionStorage.removeItem("hasStartedGame");

    // BGMを停止
    bgm.pause();
    bgm.currentTime = 0;

    // リセット確認画面を閉じる
    resetModal.style.display = "none";

    // 各画面を非表示にする
    gameScreen.style.visibility = "hidden";
    gameScreen.style.display = "none";
    endingScreen.style.display = "none";
    nameScreen.style.display = "none";
    loadingScreen.style.display = "none";

    // タイトル画面に戻る
    titleScreen.style.display = "flex";
    startGameBtn.disabled = false;

    // ゲーム画面の表示も初期化
    updateBars();
    updateFace();
    updateDay();
    updateCoin();
});

/* -------------------------
   Dayの経過
   5分 = 1 Day
------------------------- */

setInterval(() => {

    if (!gameStarted) return;

    day++;

    saveStatus();
    updateBars();
    updateGrowth();

}, 300000);

/* -------------------------
   ステータス時間経過
   5秒ごと
------------------------- */

setInterval(() => {

    if (!gameStarted) return;

    love -= 2;
    hunger -= 1;
    stress += 1;

    if (love < 0) love = 0;
    if (hunger < 0) hunger = 0;
    if (stress > 100) stress = 100;

    saveStatus();

    updateBars();
    updateFace();

}, 5000);

/* =========================
クレジット
========================= */
// クレジットを開く
creditBtn.addEventListener("click", () => {
    settingPanel.style.display = "none";
    creditPanel.style.display = "block";
});

// クレジットを閉じる
creditClose.addEventListener("click", () => {
    creditPanel.style.display = "none";
    settingPanel.style.display = "block";
});

/* =========================
   ゲーム開始・終了
========================= */

const titleScreen = document.getElementById("title-screen");
const endingScreen = document.getElementById("ending-screen");

const startGameBtn = document.getElementById("start-game-btn");
// 犬の名前設定
const nameScreen = document.getElementById("name-screen");
const dogNameInput = document.getElementById("dog-name-input");
const nameConfirmBtn = document.getElementById("name-confirm-btn");

const dogNameLabel = document.getElementById("dog-name-label");
const endingDogName = document.getElementById("ending-dog-name");

// 保存済みの名前を読み込む
let dogName = localStorage.getItem("dogName") ?? "こころ";

// 名前を画面に反映
function updateDogName() {
    if (dogNameLabel) {
        dogNameLabel.textContent = dogName;
    }

    if (endingDogName) {
        endingDogName.textContent = dogName;
    }
}

const titleReturnBtn = document.getElementById("title-return-btn");
const endGameBtn = document.getElementById("end-game-btn");

const loadingScreen = document.getElementById("loading-screen");
const gameScreen = document.querySelector(".game");
// すでにゲームを開始したことがある場合
if (sessionStorage.getItem("hasStartedGame") === "true") {

    // タイトル画面とロード画面を隠す
    titleScreen.style.display = "none";

    // ゲーム本編を表示
    gameScreen.style.visibility = "visible";

    // ゲーム開始状態にする
    gameStarted = true;

    // BGM再生
    bgm.play().catch(() => {
        console.log("BGMを再生できませんでした");
    });

}
// ゲームを開始する処理
function startGame() {
    sessionStorage.setItem("hasStartedGame", "true");

    startGameBtn.disabled = true;

loadingScreen.style.display = "none";

    // ゲーム画面を表示する
    gameScreen.style.display = "block";
    gameScreen.style.visibility = "visible";

    gameStarted = true;

    setTimeout(() => {
        loadingScreen.classList.add("hide");

        setTimeout(() => {
            loadingScreen.style.display = "none";
            gameScreen.style.visibility = "visible";

            gameStarted = true;

            bgm.play().catch(() => {
                console.log("BGMを再生できませんでした");
            });
        }, 600);
    }, 800);
}

// 「はじめる」を押したとき
startGameBtn.addEventListener("click", () => {
    if (gameStarted) return;

    const savedName = localStorage.getItem("dogName");

    if (savedName !== null) {
        // 名前設定済みなら入力画面を飛ばす
        dogName = savedName;
        updateDogName();

        titleScreen.style.display = "none";
        startGame();
    } else {
        // 初回だけ名前入力画面を表示
        dogNameInput.value = "こころ";

        titleScreen.style.display = "none";
        nameScreen.style.display = "flex";
    }
});

// 名前を確定したとき
nameConfirmBtn.addEventListener("click", () => {
    const inputName = dogNameInput.value.trim();

    dogName = inputName || "こころ";

    // 名前を保存して、次回から変更できないようにする
    localStorage.setItem("dogName", dogName);

    updateDogName();

    nameScreen.style.display = "none";
    startGame();
});

// 「この名前にする！」を押したとき
nameConfirmBtn.addEventListener("click", () => {

    // 入力された名前を取得
    const inputName = dogNameInput.value.trim();

    // 空欄なら「こころ」にする
    dogName = inputName || "こころ";

    // 名前を保存
    localStorage.setItem("dogName", dogName);

    // 名前を画面に反映
    updateDogName();

    // 名前入力画面を閉じる
    nameScreen.style.display = "none";

    // ゲーム開始を記録
    sessionStorage.setItem("hasStartedGame", "true");

    startGameBtn.disabled = true;

    // ロード画面を表示
    loadingScreen.style.display = "flex";
    loadingScreen.classList.remove("hide");

    // ロード演出
    setTimeout(() => {

        loadingScreen.classList.add("hide");

        setTimeout(() => {

            loadingScreen.style.display = "none";

            // ゲーム本編を表示
            gameScreen.style.visibility = "visible";

            gameStarted = true;

            // BGM再生
            bgm.play().catch(() => {
                console.log("BGMを再生できませんでした");
            });

        }, 600);

    }, 800);

});


// ゲーム終了
function endGame() {

    gameStarted = false;

    // なでる処理を停止
    petMode = false;

    if (petCountdown) {
        clearInterval(petCountdown);
        petCountdown = null;
    }

    document.body.style.cursor = "default";

    // データ保存
    saveStatus();
    saveInventory();

    // BGM停止
    bgm.pause();
    bgm.currentTime = 0;

    // 設定などを閉じる
    settingPanel.style.display = "none";
    inventoryPanel.style.display = "none";

    // ゲーム本編を隠す
    gameScreen.style.visibility = "hidden";

    // ロード画面を表示
    showLoading("こころとの思い出を振り返ろう 🐾");

    // エンディング画面を準備
    endingScreen.style.display = "flex";

    // 少し待ってからロード画面を閉じる
    setTimeout(() => {
        hideLoading();
    }, 800);
}
// 終了ボタン
endGameBtn.addEventListener("click", () => {
    endGame();
});

// タイトルへ戻る
titleReturnBtn.addEventListener("click", () => {

    // ロード画面を表示
    showLoading("タイトルに戻っているよ");

    // ゲーム開始状態をリセット
    gameStarted = false;
    sessionStorage.removeItem("hasStartedGame");

    setTimeout(() => {

        // エンディング画面を隠す
        endingScreen.style.display = "none";

        // ゲーム本編を隠す
        gameScreen.style.visibility = "hidden";

        // タイトル画面を表示
        titleScreen.style.display = "flex";

        // 開始ボタンを再び押せるようにする
        startGameBtn.disabled = false;

        // ロード画面を閉じる
        hideLoading();

    }, 800);

});

/* -------------------------
   初期化
------------------------- */

updateBars();
updateFace();
updateDay();
updateGrowth();
