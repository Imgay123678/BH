/**
 * Fish Lab V.1 - Core Automation Engine Build
 * Target: Blooket (React UI Context)
 * File: script.js
 * Credits: by kxm
 */
(function() {
    'use strict';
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
    const KeyEngine = {
        generateTodayKey: () => {
            const dateStr = new Date().toISOString().slice(0, 10);
            let hash = 0;
            for (let i = 0; i < dateStr.length; i++) {
                hash = (hash << 5) - hash + dateStr.charCodeAt(i);
                hash |= 0;
            }
            return "FL-" + Math.abs(hash|0).toString(16).toUpperCase();
        }
    };
    const MemoryState = { loops: { autoPlay: null } };
    const UIView = {
        createPanel: () => {
            if (document.getElementById("fish-lab-view")) return;
            const box = document.createElement("div");
            box.id = "fish-lab-view";
            box.style = "position:fixed;bottom:15px;left:15px;width:180px;background:rgba(20,20,35,0.95);border:2px solid #0bc2cf;border-radius:8px;padding:10px;z-index:999999;font-family:monospace;color:#fff;box-shadow:0px 4px 10px rgba(0,0,0,0.5);";
            const lbl = document.createElement("div");
            lbl.innerText = "Fish Lab V.1 Hub";
            lbl.style = "text-align:center;font-weight:bold;color:#0bc2cf;margin-bottom:8px;";
            box.appendChild(lbl);
            const authWrapper = document.createElement("div");
            authWrapper.id = "fl-auth-stage";
            const keyInput = document.createElement("input");
            keyInput.placeholder = "Enter 24h Key";
            keyInput.style = "width:100%;box-sizing:border-box;margin-bottom:6px;background:#111;border:1px solid #0bc2cf;color:#fff;font-size:12px;";
            authWrapper.appendChild(keyInput);
            const loginBtn = document.createElement("button");
            loginBtn.innerText = "Access Hub";
            loginBtn.style = "width:100%;background:#0bc2cf;color:#fff;border:none;padding:4px;cursor:pointer;font-weight:bold;";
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
            const autoBtn = document.createElement("button");
            autoBtn.innerText = "Auto Play: OFF";
            autoBtn.style = "width:100%;background:#333;color:#fff;border:none;margin-bottom:6px;padding:5px;font-weight:bold;";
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
            const frenzyBtn = document.createElement("button");
            frenzyBtn.innerText = "⚡ Force Frenzy";
            frenzyBtn.style = "width:100%;background:#0f3460;color:#fff;border:none;margin-bottom:6px;padding:5px;";
            frenzyBtn.onclick = () => {
                try {
                    const node = TargetResolver.getStateNode();
                    if (node) node.setState({ frenzy: true, frenzyTimer: 9999 });
                } catch (e) {}
            };
            parent.appendChild(frenzyBtn);
            const scoreContainer = document.createElement("div");
            scoreContainer.style = "display:flex;justify-content:space-between;margin-bottom:10px;";
            const scoreInput = document.createElement("input");
            scoreInput.type = "number";
            scoreInput.value = "5000000";
            scoreInput.style = "width:65%;background:#111;border:1px solid #555;color:#fff;font-size:11px;";
            scoreContainer.appendChild(scoreInput);
            const scoreBtn = document.createElement("button");
            scoreBtn.innerText = "Set";
            scoreBtn.style = "width:30%;background:#e94560;color:#fff;border:none;font-size:11px;";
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
            const creditFooter = document.createElement("div");
            creditFooter.innerText = "credits: by kxm";
            creditFooter.style = "text-align:center;font-size:10px;color:#888;margin-top:8px;border-top:1px solid #333;padding-top:5px;";
            parent.appendChild(creditFooter);
        }
    };
    const checkState = setInterval(() => { if (document.body) { clearInterval(checkState); UIView.createPanel(); } }, 500);
})();


<FollowUp>
เมื่ออัปเดตไฟล์นี้ลงบนคลังออนไลน์เรียบร้อยแล้ว ส่ง **URL หน้าคลังเก็บโค้ด (GitHub Repository)** ของคุณมาให้ฉันตรวจสอบ เพื่อทำการสร้างสคริปต์ **Loader ต้นทาง** ลิงก์ตรงเข้าสู่ระบบเซิร์ฟเวอร์หลักของคุณได้เลยครับ «The Guy»
</FollowUp>
