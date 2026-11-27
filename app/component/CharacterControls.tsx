"use client";

import { useState, useEffect, useTransition } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

export type SortOption = "likes" | "utilityRating";
export type SortOrder = "desc" | "asc";
export type OwnershipFilter = "all" | "owned" | "unowned";
export type BulkOwnershipMode = "MARK_OWNED" | "MARK_UNOWNED";

interface CharacterControlsProps {
    userId?: string;
    totalCharactersCount?: number;
    selectedCharacterIds?: string[];
    isManagingOwnership?: boolean;
    isSavingOwnership?: boolean;
    onToggleManageOwnership?: () => void;
    onSelectAll?: () => void;
    onDeselectAll?: () => void;
    onBulkOwnershipAction?: (mode: BulkOwnershipMode) => void;
    onSearchChange?: (search: string, sortBy: SortOption, sortOrder: SortOrder, ownership: OwnershipFilter) => void;
}

export function CharacterControls({ 
    userId,
    totalCharactersCount = 0,
    selectedCharacterIds = [],
    isManagingOwnership = false,
    isSavingOwnership = false,
    onToggleManageOwnership,
    onSelectAll,
    onDeselectAll,
    onBulkOwnershipAction,
    onSearchChange, 
}: CharacterControlsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") ?? "");
    const [sortBy, setSortBy] = useState<SortOption>(
        (searchParams.get("sortBy") as SortOption) || "likes"
    );
    const [sortOrder, setSortOrder] = useState<SortOrder>(
        (searchParams.get("sortOrder") as SortOrder) || "desc"
    );
    const [ownership, setOwnership] = useState<OwnershipFilter>(
        (searchParams.get("ownership") as OwnershipFilter) || "all"
    );

    const [isPending, startTransition] = useTransition();

    const updateUrlParams = (search: string, sort: SortOption, order: SortOrder, own: OwnershipFilter) => {
        const params = new URLSearchParams(searchParams.toString());

        if (search.trim()) {
            params.set("search", search.trim());
        } else {
            params.delete("search");
        }

        params.set("sortBy", sort);
        params.set("sortOrder", order);

        if (own !== "all") {
            params.set("ownership", own);
        } else {
            params.delete("ownership");
        }

        startTransition(() => {
            // Updates browser URL without full page refresh
            router.push(`${pathname}?${params.toString()}`);
        });

        // Optional callback for parent component local handling
        if (onSearchChange) {
            onSearchChange(search, sort, order, own);
        }
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            updateUrlParams(searchTerm, sortBy, sortOrder, ownership);
        }, 300);

        return () => clearTimeout(handler);
    }, [searchTerm, sortBy, sortOrder, ownership]);

    return (
        <div className="w-full max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-gray-900/80 border border-gray-800 shadow-xl backdrop-blur-md transition-all">
            {/* TOP BAR: Search & Filters */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
                
                {/* SEARCH INPUT */}
                <div className="relative flex-1 w-full">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search hero by name..."
                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-gray-950/70 text-gray-200 placeholder-gray-500 rounded-xl border border-gray-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                    />

                    {searchTerm && (
                        <button
                        onClick={() => setSearchTerm("")}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                        >
                        ✕
                        </button>
                    )}
                </div>

                {/* CONTROLS GROUP */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                
                    {/* OWNERSHIP FILTER */}
                    {userId && (
                        <div className="relative w-36">
                            <label htmlFor="ownership-select" className="sr-only">Ownership Filter</label>
                            <select
                                id="ownership-select"
                                value={ownership}
                                onChange={(e) => setOwnership(e.target.value as OwnershipFilter)}
                                className="w-full py-2.5 pl-3 pr-8 text-sm bg-gray-950/70 text-gray-200 rounded-xl border border-gray-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                            >
                                <option value="all" className="bg-gray-900 text-gray-200">All Heroes</option>
                                <option value="owned" className="bg-gray-900 text-emerald-400">Owned</option>
                                <option value="unowned" className="bg-gray-900 text-gray-400">Unowned</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    )}

                    {/* SORT BY */}
                    <div className="relative flex-1 sm:w-40">
                        <label htmlFor="sort-select" className="sr-only">Order By</label>
                        <select
                            id="sort-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            className="w-full py-2.5 pl-3 pr-8 text-sm bg-gray-950/70 text-gray-200 rounded-xl border border-gray-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                        >
                            <option value="likes" className="bg-gray-900 text-gray-200">Likes</option>
                            <option value="utilityRating" className="bg-gray-900 text-gray-200">Utility Rating</option>
                        </select>

                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    {/* SORT DIRECTION */}
                    <button
                        type="button"
                        onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                        title={`Sort ${sortOrder === "desc" ? "Descending" : "Ascending"}`}
                        className="p-2.5 bg-gray-950/70 text-gray-300 rounded-xl border border-gray-800 hover:bg-gray-800 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                    >
                        <svg
                            className={`w-5 h-5 transition-transform duration-200 ${sortOrder === "asc" ? "rotate-180" : ""}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                        </svg>
                    </button>

                    {/* MANAGE OWNERSHIP BUTTON */}
                    {userId && (
                        <div className="relative group">
                            <button
                                type="button"
                                onClick={onToggleManageOwnership}
                                aria-label={isManagingOwnership ? "Cancel Managing Roster" : "Manage Roster"}
                                className={`px-3 py-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                                    isManagingOwnership
                                    ? "bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20"
                                    : "bg-indigo-600/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30"
                                }`}
                            >
                                {isManagingOwnership ? (
                                    /* Cancel / Close Icon when editing */
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                ) : (
                                    /* User Check / Checklist Icon when idle */
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                    </svg>
                                )}
                                <span className="hidden sm:inline">
                                    {isManagingOwnership ? "Cancel Editing" : "Manage Roster"}
                                </span>
                            </button>
                            
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block sm:group-hover:hidden z-30 px-2 py-1 text-[10px] font-medium text-white bg-gray-950 border border-gray-800 rounded-md shadow-lg whitespace-nowrap pointer-events-none">
                                {isManagingOwnership ? "Exit Batch Mode" : "Select Multiple Heroes"}
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* EXPANDABLE MANAGEMENT TOOLBAR (Visible when editing mode is enabled) */}
            {userId && isManagingOwnership && (
                <div className="mt-3 pt-3 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
                
                {/* COUNTER STATUS */}
                    <div className="text-xs text-gray-400">
                        Selected: <span className="font-bold text-emerald-400">{selectedCharacterIds.length}</span> / {totalCharactersCount}
                    </div>

                    {/* ACTIONS */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                            type="button"
                            onClick={onSelectAll}
                            className="px-3 py-1.5 text-xs font-medium text-gray-300 hover:text-white bg-gray-800/60 hover:bg-gray-800 rounded-lg border border-gray-700/50 transition-colors cursor-pointer"
                        >
                            Select All
                        </button>
                        <button
                            type="button"
                            onClick={onDeselectAll}
                            className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-gray-200 bg-gray-800/40 hover:bg-gray-800 rounded-lg border border-gray-700/30 transition-colors cursor-pointer"
                        >
                            Deselect All
                        </button>
                        <div className="flex items-center gap-1.5 ml-1">
                            {/* MARK AS OWNED */}
                            <div className="relative group">
                                <button
                                    type="button"
                                    onClick={() => onBulkOwnershipAction?.("MARK_OWNED")}
                                    disabled={isSavingOwnership || selectedCharacterIds.length === 0}
                                    aria-label="Mark selected as owned"
                                    className="px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-600/40 disabled:opacity-40 rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                    <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="hidden sm:inline">Mark Owned</span>
                                </button>
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 px-2 py-1 text-[10px] font-medium text-emerald-200 bg-emerald-950 border border-emerald-800/80 rounded-md shadow-lg whitespace-nowrap pointer-events-none">
                                    Set selected as Owned
                                </div>
                            </div>

                            {/* MARK AS UNOWNED */}
                            <div className="relative group">
                                <button
                                    type="button"
                                    onClick={() => onBulkOwnershipAction?.("MARK_UNOWNED")}
                                    disabled={isSavingOwnership || selectedCharacterIds.length === 0}
                                    aria-label="Mark selected as unowned"
                                    className="px-3 py-1.5 text-xs font-semibold text-rose-300 bg-rose-950/60 hover:bg-rose-900/80 border border-rose-600/40 disabled:opacity-40 rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                    {/* Minus-Circle Icon */}
                                    <svg className="w-4 h-4 text-rose-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="hidden sm:inline">Mark Unowned</span>
                                </button>

                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-30 px-2 py-1 text-[10px] font-medium text-rose-200 bg-rose-950 border border-rose-800/80 rounded-md shadow-lg whitespace-nowrap pointer-events-none">
                                    Set selected as Unowned
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            )}

            {/* ROUTER PENDING INDICATOR */}
            {isPending && (
                <div className="mt-2 text-right">
                    <span className="text-[11px] font-medium text-indigo-400 animate-pulse">
                        Updating roster...
                    </span>
                </div>
            )}
        </div>
    );
}