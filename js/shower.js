document.addEventListener("DOMContentLoaded", () => {

/* =========================
   HTML要素の取得
========================= */

const dog = document.getElementById("shower-dog");
const bathroom = document.getElementById("bathroom");

const foamArea = document.getElementById("foam-area");
const waterEffect = document.getElementById("water-effect");

const shampooBtn = document.getElementById("shampoo-btn");
const rinseBtn = document.getElementById("rinse-btn");
const towelBtn = document.getElementById("towel-btn");

const stepText = document.getElementById("shower-step");
const messageText = document.getElementById("shower-message");

const backBtn = document.getElementById("back-btn");

const settingBtn = document.getElementById("setting-btn");
const settingPanel = document.getElementById("setting-panel");

const bgm = document.getElementById("bgm");
const se = document.getElementById("se");
/* =========================
   BGM・効果音の再生
========================= */

// BGMを再生
function startBGM() {
    bgm.play().catch(error => {
        console.log("BGMの再生に失敗しました", error);
    });
}

// 効果音を再生
function playSE() {
    se.currentTime = 0;

    se.play().catch(error => {
        console.log("効果音の再生に失敗しました", error);
    });
}
const bgmSlider = document.getElementById("volum");
const seSlider = document.getElementById("se-volum");


 /* =========================
   ゲームの状態
========================= */

let currentStep = 0;

/*
    0：シャンプー
    1：すすぎ
    2：タオル
    3：完了
*/
let isDrawing = false;

    const gridSize = 5;
    const totalCells = gridSize * gridSize;
    const completeCount = 18;

    let completedCells = new Set();

    let foamElements = new Map();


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
BGM / SE
------------------------- */

// 共通の音量設定を読み込む
loadSoundSettings();

// 音量を反映
bgm.volume = bgmVolume / 100;
se.volume = seVolume / 100;

// スライダーに現在の音量を表示
bgmSlider.value = bgmVolume;
seSlider.value = seVolume;

// BGM音量
bgmSlider.addEventListener("input", () => {

    bgmVolume = Number(bgmSlider.value);

    bgm.volume = bgmVolume / 100;

    saveSoundSettings();

    bgmSlider.style.background =
        `linear-gradient(
            to right,
            #f3b2c1 0%,
            #f3b2c1 ${bgmVolume}%,
            #d8d3c9 ${bgmVolume}%,
            #d8d3c9 100%
        )`;
});

// 効果音量
seSlider.addEventListener("input", () => {
    seVolume = Number(seSlider.value);
    se.volume = seVolume / 100;
    saveSoundSettings();
});

// BGM再生
document.addEventListener("click", () => {
    bgm.play().catch(() => {
        console.log("BGMを再生できませんでした");
    });
}, { once: true });

/* =========================
   ホームへ戻る
========================= */
backBtn.addEventListener("click", () => {
    location.href = "index.html";
});

/* =========================
       STEP表示
========================= */

    function updateMessage(step, message) {

        stepText.textContent = step;
        messageText.textContent = message;

    }


    /* =========================
       進行状況のリセット
    ========================= */

    function resetDrawing() {

        completedCells.clear();
        foamElements.clear();

        foamArea.innerHTML = "";
        waterEffect.innerHTML = "";

    }


    /* =========================
       こころの体の位置を取得
    ========================= */

    function getDogPosition(event) {

        const rect = dog.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (
            x < 0 ||
            y < 0 ||
            x > rect.width ||
            y > rect.height
        ) {
            return null;
        }

        const column = Math.min(
            gridSize - 1,
            Math.floor((x / rect.width) * gridSize)
        );

        const row = Math.min(
            gridSize - 1,
            Math.floor((y / rect.height) * gridSize)
        );

        return {
            x: event.clientX,
            y: event.clientY,
            column,
            row,
            key: row * gridSize + column
        };

    }


    /* =========================
       エフェクトの作成
    ========================= */

    function createEffect(position, type) {

        const areaRect = bathroom.getBoundingClientRect();

        const x = position.x - areaRect.left;
        const y = position.y - areaRect.top;

        const effect = document.createElement("span");

        effect.style.position = "absolute";
        effect.style.left = `${x}px`;
        effect.style.top = `${y}px`;
        effect.style.transform = "translate(-50%, -50%)";
        effect.style.pointerEvents = "none";


        /* -------------------------
           シャンプー：泡を表示
        ------------------------- */

        if (type === "foam") {

            const foam = document.createElement("img");

            foam.src = "img/awa.png";
            foam.alt = "";

            foam.style.position = "absolute";
            foam.style.width = "75px";
            foam.style.height = "75px";
            foam.style.objectFit = "contain";

            foam.style.left = `${x}px`;
            foam.style.top = `${y}px`;

            foam.style.transform = "translate(-50%, -50%)";
            foam.style.pointerEvents = "none";

            foamArea.appendChild(foam);

            foamElements.set(position.key, foam);


        /* -------------------------
           シャワー：水を表示
        ------------------------- */

        } else if (type === "water") {

            effect.textContent = "💧";
            effect.style.fontSize = "25px";

            waterEffect.appendChild(effect);

            setTimeout(() => {
                effect.remove();
            }, 400);


        /* -------------------------
           タオル：キラキラを表示
        ------------------------- */

        } else if (type === "towel") {

            effect.textContent = "✨";
            effect.style.fontSize = "25px";

            waterEffect.appendChild(effect);

            setTimeout(() => {
                effect.remove();
            }, 500);

        }

    }


/* =========================
   シャンプー開始
========================= */
shampooBtn.addEventListener("click", () => {

    if (currentStep !== 0) return;

    dog.style.cursor ='url("./img/shampoo.png") 16 16, auto';

    playSE();
    startBGM();

    completedCells.clear();

    updateMessage(
        "STEP 1：シャンプー",
        "こころの体をなぞって泡立てよう！"
    );

});

/* =========================
   すすぎ開始
========================= */

rinseBtn.addEventListener("click", () => {

    if (currentStep !== 0) return;

    currentStep = 1;

    dog.style.cursor ='url("./img/showerhead.png") 16 16, auto';

    playSE();
    updateMessage(
        "STEP 2：シャワー",
        "シャワーで泡をきれいに流そう！"
    );
});
/* =========================
   タオル開始
========================= */
towelBtn.addEventListener("click", () => {
    if (currentStep !== 1) return;

    currentStep = 2;

    dog.style.cursor ='url("./img/towel.png") 16 16, auto';

    playSE();

    updateMessage(
        "STEP 3：タオル",
        "タオルでこころの体を拭いてあげよう！"
    );
});
/* =========================
   こころをなぞったときの処理
========================= */
function drawOnDog(event) {
    if (!isDrawing || currentStep >= 3) return;

    const position = getDogPosition(event);
    if (!position) return;

    if (completedCells.has(position.key)) return;

    completedCells.add(position.key);

    if (currentStep === 0) {

        // 泡は最大18個まで
        if (foamElements.size < completeCount) {
            createEffect(position, "foam");
        }

    } else if (currentStep === 1) {

        // シャワーを当てた位置の泡を探す
        const showerX = position.x;
        const showerY = position.y;

        foamElements.forEach((foam, key) => {

            const foamRect = foam.getBoundingClientRect();

            const foamX = foamRect.left + foamRect.width / 2;
            const foamY = foamRect.top + foamRect.height / 2;

            const distance = Math.hypot(
                showerX - foamX,
                showerY - foamY
            );

            // 泡の中心から50px以内なら消す
            if (distance < 50) {
                foam.remove();
                foamElements.delete(key);
            }
        });
        createEffect(position, "water");
    } else if (currentStep === 2) {
        createEffect(position, "towel");
    }
    checkProgress();
}
/* =========================
   進行状況の確認
========================= */
function checkProgress() {

    if (completedCells.size < completeCount) return;

    if (currentStep === 0) {
        // こころを濡れた姿に変更
        dog.src = "img/inu_woret.png";

        updateMessage(
            "シャンプー完了！🫧",
            "泡立て完了！シャワーボタンを押してね！"
        );

        shampooBtn.disabled = true;
        rinseBtn.disabled = false;

    } else if (currentStep === 1) {

        updateMessage(
            "すすぎ完了！🚿",
            "泡が流れたよ！タオルボタンを押してね！"
        );

        rinseBtn.disabled = true;
        towelBtn.disabled = false;

    } else if (currentStep === 2) {

        currentStep = 3;
        finishBath();

    }

    // マスの進行状況だけリセット
    completedCells.clear();

}

    /* =========================
       おふろ完了
    ========================= */

    function finishBath() {

        shampooBtn.disabled = true;
        rinseBtn.disabled = true;
        towelBtn.disabled = true;
        // こころをきれいな姿に戻す
        dog.src = "img/dog.png";
        updateMessage(
            "おふろ完了！🎉",
            "こころがピカピカになったよ！ありがとう！"
        );

        hp = Math.max(hp - 20, 0);
        hunger = Math.max(hunger - 15, 0);
        stress = Math.min(stress + 10, 100);
        love = Math.min(love + 5, 100);

        /* -------------------------
           清潔度を100にする
        ------------------------- */

        localStorage.setItem("cleanliness", 100);

        try {
            cleanliness = 100;
        } catch (error) {
        }

        if (typeof saveStatus === "function") {
            saveStatus();
        }


        /* -------------------------
           完了エフェクト
        ------------------------- */

        const finishEffect = document.createElement("div");

        finishEffect.textContent = "✨　　　✨";

        finishEffect.style.position = "absolute";
        finishEffect.style.top = "50%";
        finishEffect.style.left = "50%";
        finishEffect.style.transform = "translate(-50%, -50%)";
        finishEffect.style.fontSize = "35px";
        finishEffect.style.zIndex = "20";
        finishEffect.style.pointerEvents = "none";

        bathroom.appendChild(finishEffect);

    }


    /* =========================
       マウス・タッチ操作
    ========================= */

    dog.addEventListener("pointerdown", (event) => {

        if (currentStep >= 3) return;

        isDrawing = true;

        dog.setPointerCapture(event.pointerId);

        startBGM();

        drawOnDog(event);

    });


    /* -------------------------
       マウス・指を動かしたとき
    ------------------------- */

    dog.addEventListener("pointermove", (event) => {

        drawOnDog(event);

    });


    /* -------------------------
       マウス・指を離したとき
    ------------------------- */

    dog.addEventListener("pointerup", () => {

        isDrawing = false;

    });


    /* -------------------------
       操作がキャンセルされたとき
    ------------------------- */

    dog.addEventListener("pointercancel", () => {

        isDrawing = false;

    });


    /* =========================
       初期状態
    ========================= */

    rinseBtn.disabled = true;
    towelBtn.disabled = true;

    updateMessage(
        "STEP 1：シャンプー",
        "シャンプーを選んで、こころの体をなぞろう！"
    );

});