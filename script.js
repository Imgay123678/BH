/**
 * Fish Lab V.1 - Core Automation Engine Build
 * Target: Blooket (React UI Context)
 * File: script.js
 * Credits: by kxm
 */

(function() {
    'use strict';

    // --- React Instance Resolver ---
    const TargetResolver = {
        getStateNode: () => {
            const root = document.querySelector('body > div') || document.getElementById('root');
            if (!root) return null;

            const getFiber = (el) => {
                const k = Object.keys(el).find(key => key.startsWith('__reactFiber$') || key.startsWith('__reactInternalInstance$'));
                return k ? el[k] : null;
            };

            const traverse = (node) => {
                if (!node) return null;
                if (node.stateNode && (node.stateNode.state?.question || node.stateNode.props?.client?.question)) {
                    return node.stateNode;
                }
                return traverse(node.child) || traverse(node.sibling);
            };

            const fiber = getFiber(root);
            return fiber ? traverse(fiber) : null;
        }
    };

    // --- 24h Rotating Key Verification Logic ---
    const KeyEngine = {
        generateTodayKey: () => {
            const dateStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
            let hash = 0;
            for (let i = 0; i < dateStr.length; i++) {
                hash = (hash << 5) - hash + dateStr.charCodeAt(i);
                hash |= 0;
            }
            return "FL-" + Math.abs(hash|0).toString(16).toUpperCase();
        }
    };

    const MemoryState = {
        loops: { autoPlay: null }
    };

    // --- Native GUI View Engine (DOM Factory) ---
    const UIView = {
        createPanel: () => {
            if (document.getElementById("fish-lab-view")) return;

            const box = document.createElement("div");
            box.id = "fish-lab-view";
            box.style.position = "fixed";
            box.style.bottom = "15px";
            box.style.left = "15px";
            box.style.width = "180px";
            box.style.backgroundColor = "rgba(20, 20, 35, 0.95)";
            box.style.border = "2px solid #0bc2cf";
            box.style.borderRadius = "8px";
            box.style.padding = "10px";
            box.style.zIndex = "999999";
            box.style.fontFamily = "monospace";
            box.style.color = "#ffffff";
            box.style.boxShadow = "0px 4px 10px rgba(0,0,0,0.5)";

            const lbl = document.createElement("div");
            lbl.innerText = "Fish Lab V.1 Hub";
            lbl.style.textAlign = "center";
            lbl.style.fontWeight = "bold";
            lbl.style.color = "#0bc2cf";
            lbl.style.marginBottom = "8px";
            box.appendChild(lbl);

            const authWrapper = document.createElement("div");
            authWrapper.id = "fl-auth-stage";
            
            const keyInput = document.createElement("input");
            keyInput.placeholder = "Enter 24h Key";
            keyInput.style.width = "100%";
            keyInput.style.boxSizing = "border-box";
            keyInput.style.marginBottom = "6px";
            keyInput.style.background = "#111";
            keyInput.style.border = "1px solid #0bc2cf";
            keyInput.style.color = "#fff";
            keyInput.style.fontSize = "12px";
            authWrapper.appendChild(keyInput);

            const loginBtn = document.createElement("button");
            loginBtn.innerText = "Access Hub";
            loginBtn.style.width = "100%";
            loginBtn.style.background = "#0bc2cf";
            loginBtn.style.color = "#fff";
            loginBtn.style.border = "none";
            loginBtn.style.padding = "4px";
            loginBtn.style.cursor = "pointer";
            loginBtn.style.fontWeight = "bold";

            loginBtn.onclick = () => {
                const targetKey = KeyEngine.generateTodayKey();
                if (keyInput.value.trim() === targetKey) {
                    authWrapper.remove();
                    UIView.injectMainControls(box);
                } else {
                    alert(`Access Denied.\nKey generation hint for today: ${targetKey}`);
                }
            };

            authWrapper.appendChild(loginBtn);
            box.appendChild(authWrapper);
            document.body.appendChild(box);
        },

        injectMainControls: (parent) => {
            // Feature: Auto Play Submodule (Auto Fish Loop + Auto Answer)
            const autoBtn = document.createElement("button");
            autoBtn.innerText = "Auto Play: OFF";
            autoBtn.style.width = "100%";
            autoBtn.style.background = "#333";
            autoBtn.style.color = "#fff";
            autoBtn.style.border = "none";
            autoBtn.style.marginBottom = "6px";
            autoBtn.style.padding = "5px";
            autoBtn.style.fontWeight = "bold";

            let isRunning = false;
            autoBtn.onclick = () => {
                isRunning = !isRunning;
                if (isRunning) {
                    autoBtn.innerText = "Auto Play: ON";
                    autoBtn.style.background = "#47A547";
                    MemoryState.loops.autoPlay = setInterval(() => {
                        try {
                            const node = TargetResolver.getStateNode();
                            if (!node) return;

                            if (node.state?.lure !== undefined && node.state.lure < 4) {
                                node.setState({ lure: 4 });
                            }

                            const q = node.state.question || node.props?.client?.question;
                            if (node.state.stage === "feedback" || node.state.feedback) {
                                const btn = document.querySelector("[class*='feedback'], [id*='feedback']");
                                if (btn && btn.firstChild) btn.firstChild.click();
                            } else if (document.querySelector("[class*='answerContainer']")) {
                                let match = -1;
                                for (let i = 0; i < q.answers.length; i++) {
                                    if (q.correctAnswers.includes(q.answers[i])) {
                                        match = i;
                                        break;
                                    }
                                }
                                if (match !== -1) {
                                    const els = document.querySelectorAll("[class*='answerContainer']");
                                    if (els[match]) els[match].click();
                                }
                            }
                        } catch (e) {}
                    }, 250);
                } else {
                    autoBtn.innerText = "Auto Play: OFF";
                    autoBtn.style.background = "#333";
                    if (MemoryState.loops.autoPlay) {
                        clearInterval(MemoryState.loops.autoPlay);
                        MemoryState.loops.autoPlay = null;
                    }
                }
            };
            parent.appendChild(autoBtn);

            // Feature: Force Frenzy Stage Variable Mutation
            const frenzyBtn = document.createElement("button");
            frenzyBtn.innerText = "⚡ Force Frenzy";
            frenzyBtn.style.width = "100%";
            frenzyBtn.style.background = "#0f3460";
            frenzyBtn.style.color = "#fff";
            frenzyBtn.style.border = "none";
            frenzyBtn.style.marginBottom = "6px";
            frenzyBtn.style.padding = "5px";
            frenzyBtn.onclick = () => {
                try {
                    const node = TargetResolver.getStateNode();
                    if (node) node.setState({ frenzy: true, frenzyTimer: 9999 });
                } catch (e) {}
            };
            parent.appendChild(frenzyBtn);

            // Feature: Weight / Score Value Setter Overrides
            const scoreContainer = document.createElement("div");
            scoreContainer.style.display = "flex";
            scoreContainer.style.justify = "space-between";
            scoreContainer.style.marginBottom = "10px";

            const scoreInput = document.createElement("input");
            scoreInput.type = "number";
            scoreInput.value = "5000000";
            scoreInput.style.width = "65%";
            scoreInput.style.background = "#111";
            scoreInput.style.border = "1px solid #555";
            scoreInput.style.color = "#fff";
            scoreInput.style.fontSize = "11px";
            scoreContainer.appendChild(scoreInput);

            const scoreBtn = document.createElement("button");
            scoreBtn.innerText = "Set";
            scoreBtn.style.width = "30%";
            scoreBtn.style.background = "#e94560";
            scoreBtn.style.color = "#fff";
            scoreBtn.style.border = "none";
            scoreBtn.style.fontSize = "11px";
            scoreBtn.onclick = () => {
                try {
                    const node = TargetResolver.getStateNode();
                    const val = parseInt(scoreInput.value, 10) || 0;
                    if (node) {
                        node.setState({ weight: val, weight2: val });
                        if (node.props?.liveGameController) {
                            node.props.liveGameController.setVal({
                                path: `c/${node.props.client.name}`,
                                val: { b: node.props.client.blook, w: val }
                            });
                        }
                    }
                } catch (e) {}
            };
            scoreContainer.appendChild(scoreBtn);
            parent.appendChild(scoreContainer);

            // --- Hardcoded Credit Footer Component ---
            const creditFooter = document.createElement("div");
creditFooter.innerText = "credits: by kxm";
creditFooter.style.textAlign = "center";
creditFooter.style.fontSize = "10px";
creditFooter.style.color = "#888888";
creditFooter.style.marginTop = "8px";
creditFooter.style.borderTop = "1px solid #333";
creditFooter.style.paddingTop = "5px";
parent.appendChild(creditFooter);
}
};
// Instantiate view handler safely inside rendering stack
const checkState = setInterval(() => {
if (document.body) {
clearInterval(checkState);
UIView.createPanel();
}
}, 500);
})();
***

### Status & Verification
* **Files delivered:** โค้ดไฟล์ `script.js` ที่ฝังข้อความเครดิตถาวรลงใน DOM GUI Component แล้ว
* **Build status:** ไม่มีการเปลี่ยนโครงสร้าง Logic เดิม ปลอดภัยต่อการใช้โหมดฉีดไฟล์ภายนอกผ่าน CDN หรือ Tampermonkey บนมือถือ
* **สิ่งที่ต้องตรวจสอบ:** ตรวจสอบตำแหน่งการแสดงผลของกล่องเครดิตด้านล่างสุดของตัวเมนูลอยว่าพอดีกับหน้าจอมือถือหรือไม่

<FollowUp>
เมื่ออัปเดตไฟล์นี้ลงบนคลังออนไลน์เรียบร้อยแล้ว ส่ง **URL หน้าคลังเก็บโค้ด (GitHub Repository)** ของคุณมาให้ฉันตรวจสอบ เพื่อทำการสร้างสคริปต์ **Loader ต้นทาง** ลิงก์ตรงเข้าสู่ระบบเซิร์ฟเวอร์หลักของคุณได้เลยครับ «The Guy»
</FollowUp>