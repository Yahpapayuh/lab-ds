// Server Component: renders library components directly, the way an
// App Router consumer would.
import Link from "next/link";
import { Badge, Button, ProductCard } from "@yuhpapayuh/lab-ds";

import { Counter } from "./counter";

export default function Page() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 p-10">
      <h1 className="text-2xl font-semibold">lab-ds Next.js example</h1>

      <section className="flex flex-wrap gap-3">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="ghost">Ghost</Button>
        <Button asChild variant="link">
          <a href="https://ui.shadcn.com">Link</a>
        </Button>
      </section>

      <section className="flex flex-wrap gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <ProductCard
          image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
          productName="Trail Runner"
          brandName="Acme"
          price={129.5}
        />
        <ProductCard
          link={<Link href="#product" />}
          image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
          productName="Trail Runner (link)"
          brandName="Acme"
          price={129.5}
        />
      </section>

      <section>
        <Counter />
      </section>
    </main>
  );
}
