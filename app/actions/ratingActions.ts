"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { revalidatePath } from "next/cache";

export async function rateCharacterAction(characterId: string, ratingValue: number) 
{
    logger.info({ characterId }, "rating character action initiated");

    const session = await getSession();
    const userId = session?.userId;

    if (!userId || session?.role === "GUEST")
    {
        logger.warn(
            { userId: userId ?? "ANONYMOUS", characterId },
            "Unauthorized character rating attempt"
        );
        return { success: false, error: "Unauthorized" };
    }

    // Validate Range 1-5
    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) 
    {
        logger.warn(
            "Tried adding invalid value"
        )
        return { success: false, error: "Rating must be an integer between 1 and 5" };
    }

    try
    {
        await prisma.utilityRating.upsert({
            where: {
                userId_characterId: {
                    userId,
                    characterId,
                },
            },
            update: { value: ratingValue },
            create: {
                userId,
                characterId,
                value: ratingValue,
            },
        });

        const stats = await prisma.utilityRating.aggregate({
            where: { characterId },
            _avg: { value: true },
            _count: { value: true },
        });

        const newAverage = stats._avg.value ? parseFloat(stats._avg.value.toFixed(1)) : 0;
        const newTotal = stats._count.value ?? 0;

        await prisma.character.update({
            where: { id: characterId },
            data: {
                averageRating: newAverage,
                totalRatings: newTotal,
            }
        });

        logger.info(
            { characterId, userId },
            "Character rated successfully"
        );

        revalidatePath("/characters");
        return {
            success: true,
            userRating: ratingValue,
            averageRating: newAverage,
            totalRatings: newTotal,
        };
    } catch (error) {
        logger.error(
            {
                userId,
                characterId,
                error: error instanceof Error ? error.message : String(error),
            },
            "Failed to submit rating"
        );
        return { success: false, error: "Failed to submit rating" };
    }
}