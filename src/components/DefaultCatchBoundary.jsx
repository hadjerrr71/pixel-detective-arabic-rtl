import { ErrorComponent, Link, rootRouteId, useMatch, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();
  const isRoot = useMatch({ strict: false, select: (state) => state.id === rootRouteId });

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24">
      <ErrorComponent error={error} />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>
          حاول مجددًا
        </Button>
        <Button asChild>{isRoot ? <Link to="/">الرئيسية</Link> : <Link to="/" onClick={(e) => { e.preventDefault(); window.history.back(); }}>رجوع</Link>}</Button>
      </div>
    </div>
  );
}
