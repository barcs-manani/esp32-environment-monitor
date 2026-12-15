// import "server-only";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
    let body;
    try {
        body = await request.json();
        if(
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
        const { temperature, humidity } = body;
        if (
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

        const readingReg = await prisma.dHT22Data.create({
            data: {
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