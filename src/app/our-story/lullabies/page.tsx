import type { Metadata } from "next";
import { PLAYLISTS } from "@/lib/story/lullabies";
import { StoryPageShell } from "@/components/story/StoryPageShell";
import { SpotifyEmbedCard } from "@/components/story/SpotifyEmbedCard";

export const metadata: Metadata = {
  title: "Mishri lullabies",
  description: "Playlists for naps, play and car rides.",
  ...(PLAYLISTS.length === 0
    ? { robots: { index: false, follow: false } }
    : {}),
};

export default function LullabiesPage() {
  return (
    <StoryPageShell
      title="Mishri lullabies"
      intro="Playlists for naps, play and car rides."
      currentHref="/our-story/lullabies"
    >
      {PLAYLISTS.length === 0 ? (
        <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
          <p className="text-base text-cocoa-700">
            Our first playlists are on the way.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PLAYLISTS.map((playlist) => (
            <SpotifyEmbedCard
              key={playlist.title}
              title={playlist.title}
              description={playlist.description}
              spotifyUrl={playlist.spotifyUrl}
            />
          ))}
        </div>
      )}
    </StoryPageShell>
  );
}
