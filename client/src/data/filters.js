const types = ["minutes", "hours", "days", "custom"];

const periods = {
    minutes: Array.from({ length: 24}, (_, i) => (i + 1) * 5),
    hours: Array.from({ length: 24}, (_, i) => i + 1),
    days: Array.from({ length: 60}, (_, i) => i + 1)
}

export { types, periods }