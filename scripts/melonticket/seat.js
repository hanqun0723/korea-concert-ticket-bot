const HOST_NAME = "Ticketbot";
const WEBHOOK_URL = "https://discord.com/api/webhooks/{yours}";
SPEED_MODE = 0;

async function sleep(t) {
    return await new Promise(resolve => setTimeout(resolve, t));
}

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function theFrame() {
    if (window._theFrameInstance == null) {
      window._theFrameInstance = document.getElementById('oneStopFrame').contentWindow;
    }
  
    return window._theFrameInstance;
}

function getConcertId() {
    return document.getElementById("prodId").value;
}

function openEverySection() {
    let frame = theFrame();
    let section = frame.document.getElementsByClassName("seat_name");
    console.log(section);
    for (let i = 0; i < section.length; i++) {
        section[i].parentElement.click();
    }
}

function clickOnArea(area) {
    let frame = theFrame();
    let section = frame.document.getElementsByClassName("area_tit");
    for (let i = 0; i < section.length; i++) {
        let reg = new RegExp(area + "\$","g");
        if (section[i].innerHTML.match(reg)) {
            console.log("目前的section : ", section[i]);
            section[i].parentElement.click();
            return;
        }
    }
}

async function findSeat(area) {
    let frame = theFrame();
    let canvas = frame.document.getElementById("ez_canvas");
    let seat = canvas.getElementsByTagName("rect");
    // console.log(seat);
    console.log("座位數量 : ");
    console.log(seat.length);
    for (let i = 0; i < seat.length; i++) {
        let fillColor = seat[i].getAttribute("fill");
        // Check if fill color is different from #DDDDDD or none
        if (fillColor !== "#DDDDDD" && fillColor !== "none") {
            console.log("Rect with different fill color found:", seat[i]);
            const now = new Date();
            const timeString = `${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
            await sendDiscordNotification(`[${HOST_NAME}]\n 時間 : ${timeString} 搶到票`);

            var clickEvent = new Event('click', { bubbles: true });
            seat[i].dispatchEvent(clickEvent);
            let nextBtn = frame.document.getElementById("nextTicketSelection");
            if (nextBtn) nextBtn.click();
            return true;
        }
    }
    return false;
}

async function checkCaptchaFinish() {
    if (document.getElementById("certification").style.display != "none") {
        await waitUntilCaptchaSuccess();
    }
    return;
}

async function reload() {
    let frame = theFrame();
    //frame.document.getElementById("btnReloadSchedule").click();
    location.reload(true);
    await sleep(randomBetween(1000, 4000));
}

// 產生連續系統音效的函數
function playBeepSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime); // 800Hz 音頻
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime); // 音量30%
    
    oscillator.start();
    
    // 播放30秒後停止
    setTimeout(() => {
        oscillator.stop();
    }, 30000);
}


async function sendDiscordNotification(message) {
    await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message })
    });
}

async function searchSeat(data) {

    // console.log("searchseat");
    for (area of data.section) {
        openEverySection();
        clickOnArea(area);
        if (await findSeat(area)) {
            // console.log("成功找到座位!");
            await checkCaptchaFinish();
            let frame = theFrame();
            await sleep(500);
            let nextBtn = frame.document.getElementById("nextTicketSelection");
            if (nextBtn) nextBtn.click();
            return;
        }
        if (SPEED_MODE)
            await sleep(1000);
        else // Normal mode
            await sleep(randomBetween(3000, 4000));
    }
    // 不要再遞迴呼叫 searchSeat，改用 while 迴圈
    await searchSeat(data);
}

// --- Configuration ---
const CONFIG = {
    FRAME_ID: 'oneStopFrame',
    SEAT_MAP_CANVAS_ID: 'ez_canvas',
    CAPTCHA_IMG_ID: 'captchaImg',
    CAPTCHA_INPUT_ID: 'label-for-captcha',
    CAPTCHA_API_URL: 'http://127.0.0.1:1057/solve_captcha',
    UNAVAILABLE_SEAT_COLOR: '#DDDDDD',
    POLL_INTERVAL_MS: 100,
    POLL_TIMEOUT_MS: 30000,
    DEFAULT_NUM_SEATS: 1,
    HIGHLIGHT_STYLE: {
        stroke: 'red',
        strokeWidth: '10'
    }
};

async function waitForElement(selector, context = document, timeout = CONFIG.POLL_TIMEOUT_MS) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
        const element = context.querySelector(selector);
        if (element) return element;
        await sleep(CONFIG.POLL_INTERVAL_MS);
    }
    throw new Error(`Element with selector "${selector}" not found within ${timeout}ms.`);
}

async function FillCaptcha() {
    try {
        // console.log("FillCaptcha");
        const captchaImg = await waitForElement(`#${CONFIG.CAPTCHA_IMG_ID}`);
        const captchaImageString = captchaImg.getAttribute("src");
        if (!captchaImageString) { console.warn("Captcha image source not found."); return false; }
        const response = await fetch('http://127.0.0.1:1057/solve_captcha', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_data: captchaImageString })
        });
        if (!response.ok) console.error(`Captcha API failed with status: ${response.status}`);
        const result = await response.json();
        const captchaText = result.text;
        // console.log('Captcha solved by API:', captchaText);
        const captchaInput = document.getElementById(CONFIG.CAPTCHA_INPUT_ID);
        if (captchaInput && captchaText) {
            captchaInput.focus();
            captchaInput.value = captchaText;
            // console.log("Captcha input field filled.");
            return true;
        } else { console.warn("Captcha input field not found after solving."); return false; }
    } catch (error) {
        console.error('Error solving or filling captcha:', error, 'Please fill manually.');
        return false;
    }
}

async function waitUntilCaptchaSuccess() {
    while (true) {
        // Loop : 填驗證碼 -> 送出 -> 有錯就refresh驗證碼重來
        //                       -> 沒錯就跳出loop
        const filled = await FillCaptcha();
        if (filled) {
            // console.log("filled success");
            //await sleep(10000);
            document.getElementById("btnComplete").click();
            // [TODO] 等待錯誤訊息出現或消失, 未來可以tune
            await sleep(250);
            if (document.getElementById("certification").style.display == "none")
                break;
            // 有錯誤訊息，reload 並重來
            console.log("btnreload");
            const button_reload = document.getElementById("btnReload");
            if (button_reload) button_reload.click();
            await sleep(250); // 等待 reload 完成
        } else {
            // 填寫失敗也重來
            console.log("filled failed");
            await sleep(1000);
        }
    }
    return;
}

async function start() {
    console.log("***************Start*************")

    await sleep(2000); // first load or page reload, need to wait DOM tree Load
    await checkCaptchaFinish(); //if catchpa, solved it.

    let concertId = getConcertId();
    let data = await get_stored_value(concertId);
    await sleep(1500);
    await searchSeat(data);

    /*************** Send Ticket Info ***************/
    console.log("SearchSeat Done");
    //await sleep(3000);
    let frame = theFrame();
    // Date
    const dateElement = frame.document.getElementsByClassName('txt_prod_schedule')[0];
    const dateInfo = dateElement.textContent;
    await sendDiscordNotification(`座位資訊如下 : \n場次 : ${dateInfo}`);

    // Seat
    const seatElement = frame.document.getElementsByClassName('txt_ticket_info')[0];
    const seatInfo = seatElement.textContent;
    await sendDiscordNotification(`座位 : ${seatInfo}`);

}

start();
