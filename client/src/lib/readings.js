import { types } from "@/data/filters";

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

export function validateString(input) {
    if (
        input === null ||
        typeof input !== "string"
    ) return {
        valid: false,
    }
    return {
        valid: true
    }
}

// ISO 8601 with a required timezone: Z or +HH:MM / -HH:MM
const ISO_RE =
    /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(\.\d{1,3})?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

export function validateDateTime(input) {
    if (typeof input !== "string") {
        return { valid: false, error: "Input must be a string" };
    }

    const value = input.trim();
    const match = ISO_RE.exec(value);
    if (!match) {
        return { valid: false, error: "Must be ISO 8601 with timezone, e.g. 2026-12-16T09:00:00.000Z" };
    }

    // Reject impossible calendar dates like 2026-02-31
    const [, yearTxt, monthTxt, dayTxt] = match;
    const y = Number(yearTxt);
    const mo = Number(monthTxt);
    const d = Number(dayTxt);
    // Validate actual calendar date
    const check = new Date(0);
    check.setUTCFullYear(y, mo - 1, d);
    check.setUTCHours(0, 0, 0, 0);

    if (
        check.getUTCFullYear() !== y ||
        check.getUTCMonth() !== mo - 1 ||
        check.getUTCDate() !== d
    ) {
        return { valid: false, error: "Date does not exist" };
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return { valid: false, error: "Invalid date" };
    }

    return { valid: true, date };
}

export function isValidTimeZone(tz) {
    if (typeof tz !== "string" || !tz) return false;
    try {
        Intl.DateTimeFormat(undefined, { timeZone: tz });
        return true;
    } catch {
        return false;
    }
}

export function validateType(type) {
    if (
        type === null ||
        typeof type !== "string"
    ) return {
        valid: false
    };
    if (!types.includes(type)) return { valid: false }
    return { valid: true }
}

export function getTypeMultiplier(type) {
    switch (type) {
        case "days":
            return 24 * 60 * 60 * 1000;
        case "hours":
            return 60 * 60 * 1000;
        case "minutes":
            return 60 * 1000;
        default:
            return 1000;
    }
}

export function validateMaxPeriod(type, period) {
    if (!Number.isSafeInteger(period) || period <= 0) {
        return {
            valid: false,
            message: "Invalid period value: period must be a positive integer."
        }
    }
    const maxDays = 60;
    const maxMuiltiplier = getTypeMultiplier("days");
    const maxPeriod = maxDays * maxMuiltiplier;
    const requestMultiplier = getTypeMultiplier(type);
    const requestPeriod = requestMultiplier * period;
    if (requestPeriod > maxPeriod) return {
        valid: false,
        message: "Request has exceeded maximum period request limits"
    }

    return {
        valid: true,
        message: "Request is within period limits"
    }
}

export function validateMaxRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
    ) {
        return { valid: false, message: "Invalid date" };
    }
    const maxDays = 60;
    const maxMuiltiplier = getTypeMultiplier("days");
    const maxPeriod = maxDays * maxMuiltiplier;
    const requestPeriod = end - start;
    if (requestPeriod > maxPeriod) return {
        valid: false,
        message: "Request has exceeded maximum period request limits"
    }

    return {
        valid: true,
        message: "Request is within period limits"
    }
}