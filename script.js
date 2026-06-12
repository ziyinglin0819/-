// 1. 定義 6 個步驟所需的食材資料
const gameSteps = [
    { step: 1, text: "熱鍋冷油，加入蛋液炒至半熟後盛起備用。", right: "蛋液", options: ["蛋液", "白飯"] },
    { step: 2, text: "加入泡菜和火腿丁，拌炒出香氣。", right: "泡菜火腿", options: ["蔥花", "泡菜火腿", "香油"] },
    { step: 3, text: "加入白飯，翻炒均勻。", right: "白飯", options: ["白飯", "蛋液"] },
    { step: 4, text: "加入炒蛋與蔥花，拌勻調味。", right: "炒蛋蔥花", options: ["炒蛋蔥花", "香油"] },
    { step: 5, text: "起鍋前加入香油，更香更美味！", right: "香油", options: ["香油", "火腿丁"] },
    { step: 6, text: "撒上蔥花，完成！", right: "蔥花", options: ["蔥花", "白飯"] }
];

let currentStepIndex = 0;

// 綁定 HTML 元素
const pot = document.getElementById('pot');
const ingredientsContainer = document.getElementById('ingredients-container');
const currentStepNum = document.getElementById('current-step-num');
const hintStep = document.getElementById('hint-step');
const hintText = document.getElementById('hint-text');

// 2. 初始化/切換步驟的函數
function loadStep() {
    const currentData = gameSteps[currentStepIndex];
    
    // 更新上方的步驟文字與數字
    if(currentStepNum) currentStepNum.innerText = currentData.step;
    if(hintStep) hintStep.innerText = currentData.step;
    if(hintText) hintText.innerText = currentData.text;

    // 更新下方食譜清單的亮燈狀態
    for (let i = 1; i <= 6; i++) {
        const stepEl = document.getElementById(`step-${i}`);
        if (stepEl) {
            if (i < currentData.step) {
                stepEl.className = "step-item done";
            } else if (i === currentData.step) {
                stepEl.className = "step-item active";
            } else {
                stepEl.className = "step-item";
            }
        }
    }

    // 清空並重新生成食材
    ingredientsContainer.innerHTML = '';
    currentData.options.forEach(name => {
        const item = document.createElement('div');
        item.className = 'ingredient-item';
        item.innerText = name;
        item.dataset.name = name; // 把食材名稱存進標籤裡
        
        // 綁定拖曳偵測
        makeElementDraggable(item, currentData.right);
        ingredientsContainer.appendChild(item);
    });
}

// 3. 核心拖曳控制機制（全平台相容型）
function makeElementDraggable(el, correctName) {
    
    el.addEventListener('pointerdown', (e) => {
        // 防止手機長按選取文字或彈出選單
        e.preventDefault(); 
        
        // 取得食材當前的尺寸與位置，計算滑鼠點擊時的「相對偏移量」
        const rect = el.getBoundingClientRect();
        const shiftX = e.clientX - rect.left;
        const shiftY = e.clientY - rect.top;
        
        // 將食材改成固定定位，才能在畫面上自由移動
        el.style.position = 'fixed';
        el.style.zIndex = '1000';
        el.style.cursor = 'grabbing';
        
        // 先移動一次到點擊位置
        moveAt(e.clientX, e.clientY);

        function moveAt(pageX, pageY) {
            el.style.left = (pageX - shiftX) + 'px';
            el.style.top = (pageY - shiftY) + 'px';
        }

        // 當滑鼠/手指在畫面上移動時
        function onPointerMove(event) {
            moveAt(event.clientX, event.clientY);
            
            // 即時偵測有沒有碰到鍋子，有的話鍋子發光
            if (isOverPot(event.clientX, event.clientY)) {
                pot.classList.add('hover');
            } else {
                pot.classList.remove('hover');
            }
        }

        // 把監聽事件綁在 document 上，滑鼠移太快才不會斷掉
        document.addEventListener('pointermove', onPointerMove);

        // 當滑鼠放開或手指離開螢幕時
        document.addEventListener('pointerup', function onPointerUp(event) {
            // 立刻移除移動監聽，釋放效能
            document.removeEventListener('pointermove', onPointerMove);
            document.removeEventListener('pointerup', onPointerUp);
            pot.classList.remove('hover');

            // 判斷放開的位置是不是在鍋子範圍內
            if (isOverPot(event.clientX, event.clientY)) {
                if (el.dataset.name === correctName) {
                    alert("✨ 正確！成功放入鍋中 🍳");
                    nextStep();
                } else {
                    alert("❌ 放錯食材囉，再看一次提示！");
                    resetElementPosition();
                }
            } else {
                // 如果在空地放開，就讓食材彈回原位
                resetElementPosition();
            }
        }, { once: true }); // 確保放開事件只會被觸發一次

        // 讓食材回到下方碟子裡的位置
        function resetElementPosition() {
            el.style.position = 'static';
            el.style.zIndex = 'auto';
            el.style.left = 'auto';
            el.style.top = 'auto';
            el.style.cursor = 'grab';
        }
    });
}

// 4. 精確檢測：判斷目前坐標 (x, y) 是否在鍋子範圍內
function isOverPot(x, y) {
    if (!pot) return false;
    const potRect = pot.getBoundingClientRect();
    return (
        x >= potRect.left &&
        x <= potRect.right &&
        y >= potRect.top &&
        y <= potRect.bottom
    );
}

// 5. 前進到下一個料理步驟
function nextStep() {
    currentStepIndex++;
    if (currentStepIndex < gameSteps.length) {
        loadStep();
    } else {
        // 6 個步驟全滿，觸發破關
        const finalStep = document.getElementById(`step-6`);
        if(finalStep) finalStep.className = "step-item done";
        
        alert("🎉 恭喜！美味的泡菜炒飯大功告成！！ 👍🍳");
        
        // 破關後自動重置遊戲回到第一步
        currentStepIndex = 0;
        loadStep();
    }
}

// 6. 網頁開啟時，自動執行初始化
window.addEventListener('DOMContentLoaded', () => {
    loadStep();
});