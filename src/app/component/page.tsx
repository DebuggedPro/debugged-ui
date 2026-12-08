import { redirect } from "next/navigation";
import InnerNav from "@/components/InnerNav";
import Link from "next/link";
import { byId } from "@/lib/catalog";

export const metadata = { title: "Component · Debugged UI" };

/** Keeps the original share links working: /component?c=<id> goes to /component/<id>. Without a known id it shows the original's "not found" state. */
export default async function ComponentIndex({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  if (c && byId(c)) redirect(`/component/${c}`);
  return (
    <>
      <InnerNav />
      <div className="nf-wrap">
        <div className="nf-box">
          <b>That component was not found</b>
          <span>It may have been renamed.</span>
          <Link className="nf-btn" href="/#components">All components</Link>
        </div>
      </div>
    </>
  );
}
