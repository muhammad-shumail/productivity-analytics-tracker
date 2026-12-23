import assert from "node:assert/strict"
import { test } from "node:test"
import { buckets, daysInRange, inRange, series, toDateKey } from "../lib/dates"
import { validateTask } from "../lib/task-validation"
import { csvCell, toCSV } from "../utils/csv"

process.env.TZ = "Asia/Karachi"
const oneAm = () => new Date("2026-12-23T01:00:00+05:00") // still the 22nd in UTC
const task = (date: string, timeSpent = 60) => ({ date, timeSpent })

test("today is the local calendar day, not the UTC one", () => {
  assert.equal(toDateKey(oneAm()), "2026-12-23")
})

test("periods end today and start where their name says", () => {
  const tasks = ["2026-09-30", "2026-12-01", "2026-12-20", "2026-12-23", "2026-12-24"].map((d) => task(d))
  const dates = (range: Parameters<typeof inRange>[1]) => inRange(tasks, range, oneAm()).map((t) => t.date)
  assert.deepEqual(dates("today"), ["2026-12-23"])
  assert.deepEqual(dates("week"), ["2026-12-20", "2026-12-23"])
  assert.deepEqual(dates("month"), ["2026-12-01", "2026-12-20", "2026-12-23"])
  assert.equal(dates("all").length, 4)
  assert.equal(daysInRange("all", ["2026-12-21"], oneAm()), 3)
})

test("charts add up to the list, with no tasks, one task or many", () => {
  assert.deepEqual(series([], "today", oneAm()).minutes, [0])
  assert.deepEqual(series([task("2026-12-23", 90)], "today", oneAm()).minutes, [90])
  const tasks = [task("2026-10-02", 30), task("2026-12-23", 45), task("2026-12-23", 15)]
  for (const range of ["quarter", "year", "all"] as const) {
    const total = series(tasks, range, oneAm()).minutes.reduce((a, b) => a + b, 0)
    assert.equal(total, 90, range)
  }
  assert.equal(buckets("year", [], oneAm()).length, 12)
  assert.equal(buckets("last7", [], oneAm()).length, 7)
})

test("the form rejects what should not be saved", () => {
  assert.deepEqual(validateTask("Read", "1", "30"), { minutes: 90 })
  assert.deepEqual(validateTask("Read", "", "5"), { minutes: 5 })
  for (const [name, h, m] of [["  ", "1", "0"], ["a", "0", "0"], ["a", "", ""], ["a", "-1", "0"], ["a", "1", "60"], ["a", "1.5", "0"], ["a", "24", "1"]]) {
    assert.ok("error" in validateTask(name, h, m), `${name}|${h}|${m}`)
  }
})

test("CSV cells keep punctuation and never start a formula", () => {
  assert.equal(csvCell('a, "b"\nc'), '"a, ""b""\nc"')
  for (const start of ["=", "+", "-", "@"]) assert.equal(csvCell(`${start}1`), `"'${start}1"`)
  const rows = toCSV([
    { id: "1", name: "=HYPERLINK(1)", timeSpent: 75, category: "Work", date: "2026-12-23", createdAt: "x" },
  ]).split("\r\n")
  assert.equal(rows[1], `"'=HYPERLINK(1)","75","1h 15m","Work","2026-12-23","x"`)
})
