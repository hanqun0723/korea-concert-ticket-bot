function getConcertId() {
    return document.getElementById("prodIdNum").value;
}

function select_day(day) {
    let daysAvaible = document.getElementById("list_date");
    let num = daysAvaible.childElementCount;
    if (num <= 1) return;

    for (let i = 0; i < num; i++) {
        let dayElement = daysAvaible.children[i];
        if (dayElement.getAttribute("data-perfday") == day) {
            dayElement.children[0].click();
            console.log(dayElement.children[0]);
            return;
        }
    }
    return;
}

function select_time(time) {
    let timesAvaible = document.getElementById("list_time");
    let num = timesAvaible.childElementCount;
    if (num <= 1) return;

    for (let i = 0; i < num; i++) {
        let timeElement = timesAvaible.children[i];
        if (timeElement.children[0].children[0].innerHTML.includes(time)) {
            timeElement.children[0].click();
            return;
        }
    }
    return;
}

async function isPlaceOpen() {
    let selector = document.getElementsByClassName("box_ticketing_process")[0];
    
    if (selector.style.display == "none") {
        return false;
    }
    return true;
}

async function searchConcert() {
    console.log("searchconcert");
    let concertId = getConcertId();
    let data = await get_stored_value(concertId);

    if (!data) {
        return;
    }
    if (!await isPlaceOpen()) {
        console.log("not open");
        await sleep(200);
        searchConcert();
        return;
    }
    await sleep(500);
    select_day(data.date.replaceAll("-", ""));
    await sleep(500);
    select_time(formatTime(data.time));
    await sleep(500);

    await sleep(5000);

    //const button = document.querySelector('.button.btColorGreen.reservationBtn');
    // const button = document.querySelector('.box_btn');
    // button.click();
    // console.log("button.click");
    // //button.focus();
    // if (button && !button.disabled) { // 檢查是否存在且未被禁用
    //     console.log("button click");
    //     console.log(button);
    //     button.click();
    //     await searchConcert();
    // } else {
    //     console.log('Button not found or is disabled.');
    // }
    
    //const button = document.getElementsByClassName("reservationBtn")[0];
    console.log("ddadasdasd");
    const button = document.getElementsByClassName("type_calendar")[0];
    // const button = document.getElementsByClassName("reservationBtn")[0];
    console.log(button);
    button.click();
    const button1 = document.getElementsByClassName("btColorGreen")[0];
    console.log(button1);
    button1.focus();
    simulateMouseEvent(button1, "mousedown");
    simulateMouseEvent(button1, "mouseover");
    simulateMouseEvent(button1, "mouseup");
    simulateMouseEvent(button1, "mousedown");
    simulateMouseEvent(button1, "mouseover");
    simulateMouseEvent(button1, "mouseup");
    simulateMouseEvent(button1, "mousedown");
    simulateMouseEvent(button1, "mouseover");
    simulateMouseEvent(button1, "mouseup");
    simulateMouseEvent(button1, "click");
    simulateEnterKey(button1);
    const button2 = document.querySelector('.button.btColorGreen.reservationBtn.mhover');
    console.log(button2);
    simulateMouseEvent(button2, "mousedown");
    simulateMouseEvent(button2, "mouseover");
    simulateMouseEvent(button2, "mouseup");
    simulateMouseEvent(button2, "mousedown");
    simulateMouseEvent(button2, "mouseover");
    simulateMouseEvent(button2, "mouseup");
    simulateMouseEvent(button2, "mousedown");
    simulateMouseEvent(button2, "mouseover");
    simulateMouseEvent(button2, "mouseup");
    simulateMouseEvent(button2, "click");
    await sleep(3000);
    console.log("button2 sleep done");
    button2.click();
    simulateEnterKey(button2);
    console.log("sss");
    // if (button) {
    //     console.log(button);
    //     button.focus();
    //     simulateMouseEvent(button, "mouseover");
    //     simulateMouseEvent(button, "mousedown");
    //     simulateMouseEvent(button, "mouseup");
    //     simulateMouseEvent(button, "click");
    //     const button1 = document.querySelector('.button.btColorGreen.reservationBtn.mhover');
    //     console.log("button1");
    //     console.log(button1);
    //     document.querySelector('.button.btColorGreen.reservationBtn.mhover').click();
    //     // if (button1) {
    //     //     console.log("find button1");
    //     //     button1[0].click();
    //     // }
    //     // else
    //     //     console.log("not find button1");
    //     //simulateEnterKey(button);
    // }
    console.log("clicked reservation");
}

function simulateMouseEvent(element, eventType) {
    const event = new MouseEvent(eventType, {
        bubbles: true,
        cancelable: true,
        isTrusted: true,
        view: window
    });

    element.dispatchEvent(event);
    console.log("simulate mouse event");
}

function simulateEnterKey(element) {
    const event = new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: 'Enter',
        isTrusted: true
    });
    element.dispatchEvent(event);
}

searchConcert();