/* global Module, Log, KidsClockExplain */

Module.register("MMM-KidsClock", {
    requiresVersion: "2.15.0",

    defaults: {
        size: 480, // width in pixels. Everything scales with it
        moveUp: 0, // pixels. Negative moves it down

        showDigital: true, // 3:20
        showWords: true, // 20 minutes past 3
        showExplanation: true,
        explanationPosition: "right", // of the digital time, or "below" it
        showMultiplication: true, // "4 × 5" beside the 4

        hourColor: "#F0997B",
        minuteColor: "#5DCAA5",

        simulatedTime: null // e.g. "15:20", to see how a time looks. The clock stays there
    },

    getScripts: function () {
        return [this.file("lib/explain.js")];
    },

    getStyles: function () {
        return [this.file("MMM-KidsClock.css")];
    },

    start: function () {
        this.wrapper = null;
        this.shown = null;
        this.simulated = null;

        if (this.config.simulatedTime) {
            const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(this.config.simulatedTime);
            if (match) this.simulated = { hour: Number(match[1]), minute: Number(match[2]) };
            else Log.error(`${this.name}: can't read simulatedTime "${this.config.simulatedTime}", using the real time.`);
        }

        // Every second, so it is never late after the mirror sleeps or its time is corrected.
        // The page only changes when the minute does
        setInterval(() => this.update(), 1000);
    },

    now: function () {
        if (this.simulated) return this.simulated;
        const date = new Date();
        return { hour: date.getHours(), minute: date.getMinutes() };
    },

    // Built once. Updates only change what is already on the page
    getDom: function () {
        if (this.wrapper) return this.wrapper;

        const size = Number(this.config.size) > 0 ? Number(this.config.size) : this.defaults.size;
        const wrapper = document.createElement("div");
        wrapper.className = "kids-clock";
        wrapper.style.setProperty("--kc-size", `${size}px`);
        wrapper.style.setProperty("--kc-up", `${Number(this.config.moveUp) || 0}px`);
        wrapper.style.setProperty("--kc-hour", this.config.hourColor);
        wrapper.style.setProperty("--kc-minute", this.config.minuteColor);

        wrapper.append(this.createFace());

        const time = this.create("div", "kc-time");
        const explanation = this.create("div", "kc-explanation");
        const reading = this.create("div", "kc-reading");
        reading.classList.toggle("kc-side", this.config.explanationPosition !== "below");

        if (this.config.showDigital) {
            this.digitalHour = this.create("span", "kc-hour");
            this.digitalMinute = this.create("span", "kc-minute");
            const digital = this.create("div", "kc-digital");
            digital.append(this.digitalHour, ":", this.digitalMinute);
            time.append(digital);
        }
        if (this.config.showWords) {
            this.wordsElement = this.create("div", "kc-words");
            time.append(this.wordsElement);
        }
        if (this.config.showExplanation) {
            this.hourText = this.createExplanation(explanation, "kc-hour", "Short hand = hour");
            this.minuteText = this.createExplanation(explanation, "kc-minute", "Long hand = minutes");
        }
        reading.append(...[time, explanation].filter((part) => part.hasChildNodes()));
        wrapper.append(reading);

        this.wrapper = wrapper;
        this.update();
        return wrapper;
    },

    create: function (tag, className, text) {
        const element = document.createElement(tag);
        element.className = className;
        if (text) element.textContent = text;
        return element;
    },

    createExplanation: function (parent, className, title) {
        const box = this.create("div", `kc-explain ${className}`);
        const text = this.create("div", "kc-explain-text");
        box.append(this.create("div", "kc-explain-title", title), text);
        parent.append(box);
        return text;
    },

    svg: function (tag, attributes, text) {
        const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
        if (text !== undefined) element.textContent = text;
        return element;
    },

    // Degrees run clockwise from the 12. The face is 400 × 400
    point: function (radius, degrees) {
        const angle = (degrees * Math.PI) / 180;
        return [200 + radius * Math.sin(angle), 200 - radius * Math.cos(angle)].map((n) => Number(n.toFixed(2)));
    },

    createFace: function () {
        const face = this.svg("svg", { class: "kc-face", viewBox: "0 0 400 400" });
        this.hourSpace = this.svg("path", { class: "kc-hour-space" });
        this.minuteArc = this.svg("path", { class: "kc-minute-arc" });
        face.append(this.hourSpace, this.svg("circle", { class: "kc-rim", cx: 200, cy: 200, r: 130 }));

        for (let i = 0; i < 60; i++) {
            const [x1, y1] = this.point(130, i * 6);
            const [x2, y2] = this.point(i % 5 ? 124 : 118, i * 6);
            face.append(this.svg("line", { class: i % 5 ? "kc-tick" : "kc-tick kc-tick-big", x1, y1, x2, y2 }));
        }
        face.append(this.minuteArc);

        this.numbers = [];
        this.labels = [];
        for (let i = 1; i <= 12; i++) {
            const [x, y] = this.point(101, i * 30);
            const number = this.svg("text", { class: "kc-number", x, y }, i);
            this.numbers.push({ element: number, hour: i });

            const minute = (i % 12) * 5;
            const [labelX, labelY] = this.point(167, i * 30);
            const label = this.svg("g", { class: "kc-label" });
            const both = this.config.showMultiplication;
            label.append(this.svg("text", { class: "kc-label-minutes", x: labelX, y: both ? labelY - 8 : labelY }, `${minute} min`));
            if (both) label.append(this.svg("text", { class: "kc-label-times", x: labelX, y: labelY + 11 }, minute ? `${i} × 5` : "start"));
            this.labels.push({ element: label, minute });
            face.append(label);
        }

        this.hourHand = this.svg("line", { class: "kc-hour-hand", x1: 200, y1: 200, x2: 200, y2: 138 });
        this.minuteHand = this.svg("line", { class: "kc-minute-hand", x1: 200, y1: 200, x2: 200, y2: 86 });
        face.append(this.hourHand, this.minuteHand, this.svg("circle", { class: "kc-pin", cx: 200, cy: 200, r: 8 }));
        // Last, so a hand never hides the number it points at
        face.append(...this.numbers.map((number) => number.element));
        return face;
    },

    update: function () {
        if (!this.wrapper) return;
        const { hour, minute } = this.now();
        const key = hour * 60 + minute;
        if (key === this.shown) return;
        this.shown = key;

        const hour12 = KidsClockExplain.hour12(hour);
        const hourStart = (hour % 12) * 30;
        this.hourHand.setAttribute("transform", `rotate(${hourStart + minute / 2} 200 200)`);
        this.minuteHand.setAttribute("transform", `rotate(${minute * 6} 200 200)`);

        const from = this.point(82, hourStart).join(" ");
        const to = this.point(82, hourStart + 30).join(" ");
        this.hourSpace.setAttribute("d", minute ? `M200 200L${from}A82 82 0 0 1 ${to}Z` : "");
        const end = this.point(130, minute * 6).join(" ");
        this.minuteArc.setAttribute("d", minute ? `M200 70A130 130 0 ${minute > 30 ? 1 : 0} 1 ${end}` : "");

        for (const number of this.numbers) number.element.classList.toggle("kc-on", number.hour === hour12);
        for (const label of this.labels) label.element.classList.toggle("kc-on", label.minute <= minute);

        if (this.digitalHour) {
            this.digitalHour.textContent = hour12;
            this.digitalMinute.textContent = String(minute).padStart(2, "0");
        }
        if (this.wordsElement) {
            this.wordsElement.replaceChildren(...KidsClockExplain.words(hour, minute).map((part) => this.create("span", part.hand ? `kc-${part.hand}` : "", part.text)));
        }
        if (this.hourText) {
            this.hourText.textContent = KidsClockExplain.shortHand(hour, minute);
            this.minuteText.textContent = KidsClockExplain.longHand(minute);
        }
    }
});
