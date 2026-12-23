/* The words on the clock. No DOM in here, so it can be tested with Node */
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory();
    else root.KidsClockExplain = factory();
})(typeof self !== "undefined" ? self : this, function () {
    const hour12 = (hour) => ((hour + 11) % 12) + 1;
    const minutes = (count) => `${count} ${count === 1 ? "minute" : "minutes"}`;

    // Pieces of a sentence. The ones with a hand get that hand's color
    function words(hour, minute) {
        const past = { text: String(hour12(hour)), hand: "hour" };
        const next = { text: String(hour12(hour + 1)), hand: "hour" };
        const long = (text) => ({ text, hand: "minute" });

        if (minute === 0) return [past, { text: " o'clock" }];
        if (minute === 15) return [long("Quarter"), { text: " past " }, past];
        if (minute === 30) return [long("Half"), { text: " past " }, past];
        if (minute === 45) return [long("Quarter"), { text: " to " }, next];
        if (minute < 30) return [long(minutes(minute)), { text: " past " }, past];
        return [long(minutes(60 - minute)), { text: " to " }, next];
    }

    function shortHand(hour, minute) {
        const h = hour12(hour);
        if (minute === 0) return `It points right at ${h}. So the hour is ${h}.`;
        return `It went past ${h}. It is not at ${hour12(hour + 1)} yet. So the hour is ${h}.`;
    }

    function longHand(minute) {
        const number = Math.floor(minute / 5);
        const extra = minute % 5;
        if (minute === 0) return "It points straight up. That means o'clock.";
        if (number === 0) return `It is not at the 1 yet. Count the small marks: ${minutes(minute)}.`;
        if (extra === 0) return `It points at the ${number}. ${number} × 5 = ${minutes(minute)}.`;
        return `It went past the ${number}. ${number} × 5 = ${number * 5}, and ${extra} more makes ${minutes(minute)}.`;
    }

    return { hour12, words, shortHand, longHand };
});
