"use client";

import { useEffect, useState, useTransition } from "react";
import { CharacterData } from "./page";
import Link from "next/link";
import { Role } from "@/src/generated/enums";
import LikeButton from "./component/LikeButton";
import CommentSection from "./component/CommentSection";
import { UtilityRatingStars } from "./component/UtilityRatingStars";
import { useRouter } from "next/navigation";
import { BulkOwnershipMode, CharacterControls } from "./component/CharacterControls";
import { bulkUpdateOwnershipAction, toggleHeroOwnershipAction } from "./actions/ownership";

export default function RosterClient({ characters, userRole, userId }: { characters: CharacterData[], userRole: Role | undefined, userId: string | undefined }) {
  const router = useRouter();
  // const searchParams = useSearchParams();

  const [selectedChar, setSelectedChar] = useState<CharacterData | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<"info" | "comments">("info");

  // const currentSearch = searchParams.get("search") ?? "";
  // const currentSortBy = searchParams.get("sortBy") ?? "likes";
  // const currentSortOrder = searchParams.get("sortOrder") ?? "desc";

  // const updateParams = (key: string, value: string) => {
  //   const params = new URLSearchParams(searchParams.toString());
  //   if (value) {
  //     params.set(key, value);
  //   } else {
  //     params.delete(key);
  //   }
  //   router.push(`/?${params.toString()}`);
  // };

  // BULK SELECTION STATE
  const [isManagingOwnership, setIsManagingOwnership] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [ownedIds, setOwnedIds] = useState<string[]>([]);
  const [isSelectedOwned, setIsSelectedOwned] = useState<boolean | null>(selectedChar ? selectedChar.isOwned : false);
  const [isPending, startTransition] = useTransition();

  const toggleSelectId = (id: string) => {
    setOwnedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setOwnedIds(characters.map((c) => c.id));
  };

  const handleDeselectAll = () => {
    setOwnedIds([]);
  };

  const handleSaveOwnership = async (mode: BulkOwnershipMode) => {
    setIsSaving(true);
    try {
      const result = await bulkUpdateOwnershipAction(ownedIds, mode);
      if (result.success) {
        router.refresh();
        setIsManagingOwnership(false);
        setOwnedIds([]);
      } else {
        console.error("Failed to save:", result.error);
      }
      // Optional: trigger router.refresh() if necessary
    } catch (error) {
      console.error("Failed to save ownership", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSingleToggleOwnership = (charId: string) => {
    startTransition(async () => {
      const result = await toggleHeroOwnershipAction(charId);
      if (result.success && result.isOwned !== undefined) {
        setIsSelectedOwned(result.isOwned);
        router.refresh();
      }
    });
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="max-w-6xl mx-auto">
        {/* <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Select Hero</h1>
          <p className="text-gray-400">Click a character avatar to view stats and combat profile.</p>
        </header> */}

        <CharacterControls
          userId={userId}
          totalCharactersCount={characters.length}
          selectedCharacterIds={ownedIds}
          isManagingOwnership={isManagingOwnership}
          isSavingOwnership={isSaving}
          onToggleManageOwnership={() => setIsManagingOwnership(!isManagingOwnership)}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          onBulkOwnershipAction={handleSaveOwnership}
        />

        {/* Circular Avatars Grid */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-12">
          {characters.map((char) => {
            const isSelected = ownedIds.includes(char.id);

            return (
            <div
              key={char.id}
              onClick={() => {
                if (isManagingOwnership) {
                  toggleSelectId(char.id);
                } else {
                  setSelectedChar(char);
                  setIsSelectedOwned(char.isOwned);
                }
              }}
              className="group cursor-pointer flex flex-col items-center text-center transition-all duration-300"
            >
              <div className={`relative w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 transition-all duration-300 bg-gray-900 mb-3 flex items-center justify-center ${
                char.isOwned ? "border-emerald-500/80" : "border-gray-800 grayscale-[40%]"
              } ${isManagingOwnership && isSelected ? "ring-4 ring-indigo-500 border-indigo-500 scale-105" : ""}`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${char.rarity.colorStyle} opacity-30 group-hover:opacity-60 transition-opacity`} />
                <img 
                  src={char.imageUrl} 
                  alt={char.name}
                  className="w-full h-full object-cover object-top scale-125 pt-2 relative z-10 transition-transform duration-300 group-hover:scale-135"
                />
              </div>

              <h2 className="text-sm sm:text-base font-bold text-gray-200 group-hover:text-indigo-400 transition-colors">
                {char.name}
              </h2>
              <span className="text-[10px] sm:text-xs font-semibold text-gray-400 uppercase tracking-wider mt-0.5">
                {char.job.name} • {char.attribute.name}
              </span>
            </div>
          )})}
        </div>
      </div>

      {/* ENLARGED MODAL VIEW */}
      {selectedChar && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => { setSelectedChar(null); setIsSelectedOwned(null); }}
        >
          {/* MODAL CONTAINER */}
          <div 
            className="relative w-full max-w-4xl h-[90vh] md:h-[85vh] border border-none shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()} 
          >
            {/* TOP-RIGHT ACTION BUTTONS */}
            <div className="absolute -top-4 -right-4 md:-top-5 md:-right-4 z-50 flex items-center gap-1 md:gap-2 mx-1">
              {/* Inside Modal Content Header or Stats section: */}
              <button
                onClick={() => handleSingleToggleOwnership(selectedChar.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isSelectedOwned 
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30" 
                    : "bg-gray-800 text-gray-400 border-gray-700 hover:text-white"
                }`}
              >
                {isSelectedOwned ? "✓ Owned" : "+ Mark as Owned"}
              </button>
              {/* MOBILE COMMENT / INFO TOGGLE BUTTON */}
              <button
                onClick={() => setActiveMobileTab(activeMobileTab === "info" ? "comments" : "info")}
                title={activeMobileTab === "info" ? "Show Comments" : "Show Info"}
                className="md:hidden w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 text-white transition-colors shadow-lg border-2 border-gray-900 cursor-pointer"
              >
                {activeMobileTab === "info" ? (
                  <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </button>
              {userRole === "ADMIN" && (
                <Link
                  href={`/admin/characters/${selectedChar.id}/edit`}
                  title="Edit Character"
                  className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-lg border-2 border-gray-900"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </Link>
              )}
              <button
                onClick={() => {
                  setSelectedChar(null);
                  setIsSelectedOwned(null);
                  setActiveMobileTab("info");
                }}
                title="Close"
                className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-500 transition-colors shadow-lg border-2 border-gray-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="w-full relative h-64 flex justify-center items-center z-20 pointer-events-none">
              <img 
                src={selectedChar.imageUrl} 
                alt={selectedChar.name}
                className="absolute top-1/2 -translate-y-1/2 w-[120%] h-[130%] max-w-none object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]"
              />
            </div>

            {/* ROW 2: CONTENT SECTION */}
            <div className="flex-1 flex flex-col md:flex-row shrink-0 border border-gray-700/60 rounded-2xl overflow-hidden">
              
              {/* COLUMN 1: INFO & STATS */}
              <div className={`w-full md:w-1/2 p-6 sm:p-8 flex-col justify-between overflow-y-auto border-b md:border-b-0 md:border-r border-gray-800/80 custom-scrollbar space-y-6 ${ activeMobileTab === "info" ? "flex" : "hidden md:flex" }`}>
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-800/80 text-xs font-bold uppercase tracking-wider text-gray-300 border border-gray-700/80 w-fit">
                    <span className={`bg-gradient-to-r ${selectedChar.job.colorStyle} bg-clip-text text-transparent`}>
                      {selectedChar.job.name}
                    </span>
                    <span>•</span>
                    <span className={`bg-gradient-to-r ${selectedChar.attribute.colorStyle} bg-clip-text text-transparent`}>
                      {selectedChar.attribute.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <h2 className={`text-3xl font-extrabold bg-gradient-to-r ${selectedChar.rarity.colorStyle} text-transparent bg-clip-text`}>
                      {selectedChar.name}
                    </h2>
                    <LikeButton 
                      characterId={selectedChar.id} 
                      initialIsLiked={selectedChar.isLiked} 
                      initialLikeCount={selectedChar.likeCount} 
                      userRole={userRole}
                    />
                  </div>

                  <UtilityRatingStars
                    characterId={selectedChar.id}
                    initialAverage={selectedChar.averageRating ?? 0}
                    initialTotalRatings={selectedChar.totalRatings ?? 0}
                    initialUserRating={selectedChar.userRating ?? null}
                    isGuest={userRole === "GUEST"}
                  />

                  <div className="relative block">
                    {/* FLOATED STATS BLOCK (Floats to the right so text flows around and underneath it) */}
                    <div className="float-right ml-6 mb-4 w-37 p-3.5 bg-gray-950/70 rounded-2xl border border-gray-800/80 space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Combat Stats</h4>
                      <StatBar label="HP" value={selectedChar.stats.hp} color="bg-green-500" />
                      <StatBar label="ATK" value={selectedChar.stats.attack} color="bg-red-500" />
                      <StatBar label="DEF" value={selectedChar.stats.defense} color="bg-blue-500" />
                      <StatBar label="SPD" value={selectedChar.stats.speed} color="bg-yellow-500" />
                    </div>

                    {/* BIO TEXT */}
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {selectedChar.bio}
                    </p>

                    {/* Clear float spacing fix */}
                    <div className="clear-both"></div>
                  </div>
                </div>
              </div>

              {/* COLUMN 2: COMMENTS */}
              <div className={`w-full md:w-1/2 p-6 sm:p-8 bg-gray-950/40 flex-col overflow-y-auto md:overflow-hidden ${activeMobileTab === "comments" ? "flex" : "hidden md:flex"}`}>
                <CommentSection
                  characterId={selectedChar.id}
                  currentUserId={userId}
                  currentUserRole={userRole}
                />
              </div>

            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1 font-mono">
        <span className="text-gray-400">{label}</span>
        <span className="font-bold text-gray-200">{value}</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function RadarChart({ stats }: { stats: CharacterData["stats"] }) {
  const size = 160;
  const center = size / 2;
  const maxRadius = (size / 2) - 20; 

  // Map 0-100 stats to coordinate points
  const hpY = center - (stats.hp / 100) * maxRadius;
  const atkX = center + (stats.attack / 100) * maxRadius;
  const defY = center + (stats.defense / 100) * maxRadius;
  const spdX = center - (stats.speed / 100) * maxRadius;

  const points = `${center},${hpY} ${defY},${center} ${center},${atkX} ${spdX},${center}`;

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Grid (Diamond shape) */}
        <polygon points={`${center},20 ${size-20},${center} ${center},${size-20} 20,${center}`} fill="none" stroke="#374151" strokeWidth="1" />
        <polygon points={`${center},${center - maxRadius/2} ${center + maxRadius/2},${center} ${center},${center + maxRadius/2} ${center - maxRadius/2},${center}`} fill="none" stroke="#374151" strokeWidth="1" opacity="0.5" />
        
        {/* Axis Lines */}
        <line x1={center} y1="20" x2={center} y2={size-20} stroke="#374151" strokeWidth="1" />
        <line x1="20" y1={center} x2={size-20} y2={center} stroke="#374151" strokeWidth="1" />

        {/* The Data Polygon */}
        <polygon 
          points={points} 
          fill="rgba(99, 102, 241, 0.4)" 
          stroke="#818cf8" 
          strokeWidth="2" 
          className="transition-all duration-500 ease-out"
        />
        
        {/* Data Points */}
        <circle cx={center} cy={hpY} r="3" fill="#818cf8" />
        <circle cx={defY} cy={center} r="3" fill="#818cf8" />
        <circle cx={center} cy={atkX} r="3" fill="#818cf8" />
        <circle cx={spdX} cy={center} r="3" fill="#818cf8" />
      </svg>
      
      {/* Labels */}
      <span className="absolute top-0 text-[10px] text-green-400 font-mono font-bold">HP</span>
      <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-blue-400 font-mono font-bold">DEF</span>
      <span className="absolute bottom-0 text-[10px] text-red-400 font-mono font-bold">ATK</span>
      <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-yellow-400 font-mono font-bold">SPD</span>
    </div>
  );
}