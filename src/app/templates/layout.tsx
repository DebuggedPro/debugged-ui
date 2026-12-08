import { TPL_LOOK_SCRIPT } from "@/components/templates/theme";

/** Applies the saved dashboard appearance before first paint, so there is no flash on load. */
export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (<><script dangerouslySetInnerHTML={{ __html: TPL_LOOK_SCRIPT }} />{children}</>);
}
