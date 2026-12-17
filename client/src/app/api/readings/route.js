import "server-only";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTypeMultiplier, validateMaxPeriod, validateType, validateDateTime, validateString, validateMaxRange } from "@/lib/readings";

export async function POST(request) {
    let body;
    try {
        body = await request.json();
        if (
            body === null ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) throw new Error("Invalid record request: empty body");
    } catch (err) {
        return NextResponse.json(
            { error: err.message || "Invalid record request" },
            { status: 400 }
        );
    }

    try {
        const { deviceId, readingId, temperature, humidity } = body;
        if (
            typeof deviceId !== "string" ||
            !deviceId.trim() ||
            typeof readingId !== "number" ||
            !Number.isFinite(readingId) ||
            typeof temperature !== "number" ||
            !Number.isFinite(temperature) ||
            typeof humidity !== "number" ||
            !Number.isFinite(humidity)
        ) {
            return NextResponse.json(
                { error: "Invalid record request" },
                { status: 400 }
            )
        }

        const readingReg = await prisma.dHT22Data.upsert({
            where: {
                deviceId_readingId: {
                    deviceId: deviceId,
                    readingId: BigInt(readingId),
                }
            },
            update: {},
            create: {
                deviceId,
                readingId: BigInt(readingId),
                humidity,
                temperature
            },
            select: {
                id: true,
                recordedAt: true
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Reading received and saved",
                data: {
                    deviceId: deviceId,
                    readingId: readingId,
                    temperature: temperature,
                    humidity: humidity,
                    recordedAt: readingReg.recordedAt.toISOString(),
                }
            },
            { status: 201 }
        );
    } catch (err) {
        console.error("Record addition failed: ", err);
        return NextResponse.json(
            { error: "Failed to save reading" },
            { status: 500 }
        )
    }
}

export async function GET(request) {
    const periodStr = request.nextUrl.searchParams.get('period');
    const type = request.nextUrl.searchParams.get('type');
    const startDate = request.nextUrl.searchParams.get('from');
    const endDate = request.nextUrl.searchParams.get('to');

    if (!validateType(type).valid) {
        return NextResponse.json(
            { error: "Invalid filter request: check type" },
            { status: 400 }
        );
    }

    let start;
    let end;
    let period;

    if (type !== "custom") {
        if (!validateString(periodStr).valid) {
            return NextResponse.json(
                { error: "Invalid filter request: check period" },
                { status: 400 }
            );
        }
        period = Number(periodStr);
        if (!Number.isSafeInteger(period) || period <= 0) {
            console.error("Non-custom filter period should be a positive integer. Your input:", periodStr);
            return NextResponse.json(
                { error: "Invalid filter request: Check period" },
                { status: 400 }
            );
        }
        const maxValidate = validateMaxPeriod(type, period);
        if (!maxValidate.valid) {
            return NextResponse.json(
                { error: maxValidate.message },
                { status: 400 }
            );
        }

        const multiplier = getTypeMultiplier(type);
        const periodMs = period * multiplier;
        end = new Date();
        start = new Date(end.getTime() - periodMs);
    }
    else {
        const startValidate = validateDateTime(startDate);
        const endvalidate = validateDateTime(endDate);

        if (!startValidate.valid || !endvalidate.valid) {
            console.error("Custom filter period should have valid startDate & endDate");
            return NextResponse.json(
                { error: "Invalid filter request: Check range for custom" },
                { status: 400 }
            );
        }

        start = startValidate.date;
        end = endvalidate.date;

        if (end <= start) {
            return NextResponse.json(
                { error: "Start date must precede end date." },
                { status: 400 }
            )
        }

        const maxValidate = validateMaxRange(start, end);
        if (!maxValidate.valid) {
            return NextResponse.json(
                { error: maxValidate.message },
                { status: 400 }
            );
        }
    }

    try {
        const environmentData = await prisma.dHT22Data.findMany({
            where: {
                recordedAt: {
                    gte: start,
                    lt: end
                }
            },
            orderBy: {
                recordedAt: "asc",
            },
            select: {
                id: true,
                temperature: true,
                humidity: true,
                recordedAt: true
            }
        });

        const result = environmentData.map((ed) => ({
            ...ed,
            id: String(ed.id)
        }));
        return NextResponse.json(
            result,
            { status: 200 }
        );
    } catch (err) {
        console.error("Failed to fetch environment data: ", err.message);
        return NextResponse.json(
            { error: "Failed to fetch environment data." },
            { status: 500 }
        )
    }
}