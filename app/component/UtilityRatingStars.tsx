"use client";

import { useState, useTransition } from "react";
import { rateCharacterAction } from "../actions/ratingActions";

interface UtilityRatingStarsProps {
    characterId: string;
    initialAverage: number;
    initialTotalRatings: number;
    initialUserRating: number | null;
    isGuest: boolean;
}

export function UtilityRatingStars({
    characterId,
    initialAverage,
    initialTotalRatings,
    initialUserRating,
    isGuest,
}: UtilityRatingStarsProps) {
    const [userRating, setUserRating] = useState<number | null>(initialUserRating);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [avgRating, setAvgRating] = useState<number>(initialAverage);
    const [totalRatings, setTotalRating] = useState<number>(initialTotalRatings);
    const [isPending, startTransition] = useTransition();

    const handleRate = (value: number) => {
        if (isGuest || isPending) return;

        setUserRating(value);

        startTransition(async () => {
            const res = await rateCharacterAction(characterId, value);
            if (res.success && res.averageRating !== undefined) {
                setAvgRating(res.averageRating);
                setTotalRating(res.totalRatings ?? totalRatings);
            } else {
                setUserRating(initialUserRating);
            }
        });
    };
    
    return (
        <div className="space-y-1.5 p-3 rounded-2xl bg-gray-950/50 border border-gray-800/80">
            <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-gray-400">Utility Rating</span>
                <div className="flex items-center gap-1">
                    <span className="font-extrabold text-amber-400 text-sm">{avgRating.toFixed(1)}</span>
                    <span className="text-gray-500 text-[10px]">/ 5 ({totalRatings})</span>
                </div>
            </div>

            {/* 5-STAR RATING CONTROLLER */}
            <div className="flex items-center justify-between pt-1">
                <div 
                    className="flex items-center gap-1"
                    onMouseLeave={() => setHoverRating(0)}
                >
                    {[1, 2, 3, 4, 5].map((star) => {
                        const activeStar = hoverRating ? star <= hoverRating : star <= (userRating ?? 0);

                        return (
                        <button
                            key={star}
                            type="button"
                            disabled={isGuest || isPending}
                            onMouseEnter={() => !isGuest && setHoverRating(star)}
                            onClick={() => handleRate(star)}
                            className="p-1 hover:scale-110 transition-transform cursor-pointer disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            <svg
                            className={`w-5 h-5 transition-colors ${
                                activeStar
                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.4)]"
                                : "fill-gray-800 text-gray-700 hover:text-gray-500"
                            }`}
                            viewBox="0 0 24 24"
                            >
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                            </svg>
                        </button>
                        );
                    })}
                </div>

                <span className="text-[10px] font-medium text-gray-500">
                {isGuest
                    ? "Login to rate"
                    : userRating
                    ? `Your rating: ${userRating}/5`
                    : "Click star to rate"}
                </span>
            </div>
        </div>
    );
}