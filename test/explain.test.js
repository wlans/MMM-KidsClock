const test = require("node:test");
const assert = require("node:assert");
const { hour12, words, shortHand, longHand } = require("../lib/explain.js");

const sentence = (hour, minute) => words(hour, minute).map((part) => part.text).join("");

test("says common times the usual way", () => {
    assert.equal(sentence(15, 0), "3 o'clock");
    assert.equal(sentence(15, 1), "1 minute past 3");
    assert.equal(sentence(15, 15), "Quarter past 3");
    assert.equal(sentence(15, 20), "20 minutes past 3");
    assert.equal(sentence(15, 30), "Half past 3");
    assert.equal(sentence(15, 45), "Quarter to 4");
    assert.equal(sentence(15, 59), "1 minute to 4");
});

test("rolls over at noon and midnight", () => {
    assert.equal(sentence(0, 0), "12 o'clock");
    assert.equal(sentence(11, 50), "10 minutes to 12");
    assert.equal(sentence(12, 50), "10 minutes to 1");
    assert.equal(sentence(23, 50), "10 minutes to 12");
    assert.equal(shortHand(12, 5), "It went past 12. It is not at 1 yet. So the hour is 12.");
});

test("explains the long hand", () => {
    assert.equal(longHand(3), "It is not at the 1 yet. Count the small marks: 3 minutes.");
    assert.equal(longHand(20), "It points at the 4. 4 × 5 = 20 minutes.");
    assert.equal(longHand(22), "It went past the 4. 4 × 5 = 20, and 2 more makes 22 minutes.");
});

test("every minute of the day adds up", () => {
    for (let time = 0; time < 1440; time++) {
        const hour = Math.floor(time / 60);
        const minute = time % 60;
        const said = sentence(hour, minute);
        const spoken = Number(said.match(/(\d+)( o'clock)?$/)[1]);
        const amount = said.startsWith("Quarter") ? 15 : said.startsWith("Half") ? 30 : minute === 0 ? 0 : parseInt(said, 10);
        const total = (spoken % 12) * 60 + (said.includes(" to ") ? -amount : amount);
        assert.equal((total + 720) % 720, time % 720, said);
        assert.ok(shortHand(hour, minute).endsWith(`So the hour is ${hour12(hour)}.`));
        const sum = longHand(minute).match(/(\d+) × 5 = (\d+)(?:.*and (\d+) more makes (\d+))?/);
        if (sum) {
            assert.equal(sum[1] * 5, Number(sum[2]));
            assert.equal(Number(sum[2]) + Number(sum[3] || 0), minute);
        }
    }
});
