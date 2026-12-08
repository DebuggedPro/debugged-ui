import Link from "next/link";
import InnerNav from "@/components/InnerNav";

export default function NotFound() {
  return (
    <>
      <InnerNav />
      <div className="nf-wrap">
        <div className="nf-box">
          <b>This page was not found</b>
          <span>The link may be old, or the page has moved.</span>
          <Link className="nf-btn" href="/">Back to Debugged UI</Link>
        </div>
      </div>
    </>
  );
}
