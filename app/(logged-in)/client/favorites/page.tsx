import Link from "next/link";
import { Heart, Search } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { SpaceCard } from "@/components/spaces/space-card";
import { Button } from "@/components/ui/button";
import { getFavoriteSpaces } from "@/lib/data/spaces";
import { SPACE_DETAIL_HREF } from "@/lib/routes";

// Mis Favoritos: the published spaces the client saved, with the same cards as the search.
export default async function FavoritesPage() {
  const spaces = await getFavoriteSpaces();

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Favoritos</h1>

      {spaces.length === 0 ? (
        <ListEmptyState icon={Heart} title="No hay favoritos.">
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link href="/explore">
              <Search className="size-4" />
              Explorar espacios
            </Link>
          </Button>
        </ListEmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {spaces.map((space) => (
            <li key={space.id} className="flex">
              <SpaceCard space={space} href={`${SPACE_DETAIL_HREF}/${space.id}`} favorite={{}} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
