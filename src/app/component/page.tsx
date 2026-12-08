import InnerNav from "@/components/InnerNav";
import Link from "next/link";
import QueryRedirect from "./redirect";

export const metadata = { title: "Component · DUI" };

/** Unknown ids show the not-found state. /component?c=<id> is forwarded in the browser. */
export default function ComponentIndex() {
  return (
    <>
      <QueryRedirect />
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
