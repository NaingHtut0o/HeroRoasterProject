"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { revalidatePath } from "next/cache";

// Toggle single hero ownership
export async function toggleHeroOwnershipAction(characterId: string) {
    logger.info({ characterId }, "marking character as own action initiated");
    
    const session = await getSession();
    const userId = session?.userId;
    
    if (!userId || session?.role === "GUEST")
    {
        logger.warn(
            { userId: userId ?? "ANONYMOUS", characterId },
            "Unauthorized character marking attempt"
        );
        return { success: false, error: "Unauthorized" };
    }

    try {
        const existing = await prisma.characterOwnerShip.findUnique({
            where: {
                userId_characterId: {
                    userId,
                    characterId,
                },
            },
        });

        if (existing) {
            await prisma.characterOwnerShip.delete({
                where: {
                    userId_characterId: {
                        userId,
                        characterId,
                    },
                },
            });
        } else {
            await prisma.characterOwnerShip.create({
                data: {
                    userId,
                    characterId,
                },
            });
        }

        logger.info(
            { characterId, userId },
            "Character marked successfully"
        );

        revalidatePath("/");
        return {
            success: true,
            characterId,
            isOwned: existing ? false : true,
        };
    } catch (error) {
        logger.error(
            {
                userId,
                characterId,
                error: error instanceof Error ? error.message : String(error),
            },
            "Failed to submit marking"
        );
        return { success: false, error: "Failed to submit marking"};
    }
}

// Bulk update hero ownership
export async function bulkUpdateOwnershipAction(
    characterIds: string[],
    action: "MARK_OWNED" | "MARK_UNOWNED"
) {
    logger.info({ characterIds }, "marking character as own action initiated");
    
    const session = await getSession();
    const userId = session?.userId;
    
    if (!userId || session?.role === "GUEST")
    {
        logger.warn(
            { userId: userId ?? "ANONYMOUS", characterIds },
            "Unauthorized character marking attempt"
        );
        return { success: false, error: "Unauthorized" };
    }

    try {
        if (action === "MARK_OWNED") {
            const existing = await prisma.characterOwnerShip.findMany({
                where: {
                    userId,
                        characterId: {
                        in: characterIds,
                    },
                },
                select: {
                    characterId: true,
                },
            });

            const existingIds = new Set(existing.map(x => x.characterId));

            const data = characterIds
                .filter(id => !existingIds.has(id))
                .map(id => ({
                    userId,
                    characterId: id,
                }));

            if (data.length > 0) {
                await prisma.characterOwnerShip.createMany({
                    data,
                });
            }
        } else {
            // Remove ownership records
            await prisma.characterOwnerShip.deleteMany({
                where: {
                    userId,
                    characterId: { in: characterIds },
                },
            });
        }

        logger.info(
            { characterIds, userId },
            "Characters marked successfully"
        );
        revalidatePath("/", "page");
        return {
            success: true,
            characterIds
        };
    } catch (error) {
        logger.error(
            {
                userId,
                characterIds,
                error: error instanceof Error ? error.message : String(error),
            },
            "Failed to submit marking"
        );
        return { success: false, error: "Failed to submit marking" };
    }
}