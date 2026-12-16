import "server-only";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const response = await prisma.dHT22Data.findFirst({
            orderBy: {
                recordedAt: "desc",
            },
            select: {
                id: true,
                temperature: true,
                humidity: true,
                recordedAt: true
            }
        });

        if (!response) {
            return NextResponse.json(
                response,
                { status: 200 }
            )
        }

        return NextResponse.json(
            {
                ...response,
                id: String(response.id)
            },
            { status: 200 }
        );
    } catch (err) {
        console.error("Error fetching latest record", err.message);
        return NextResponse.json(
            { error: "Failed to fetch latest record" },
            { status: 500 }
        )
    }
}