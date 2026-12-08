"use client";
import { useState } from "react";
import { SandpackCodeEditor, SandpackLayout, SandpackPreview, SandpackProvider } from "@codesandbox/sandpack-react";
import pkg from "../../../package.json";

/** The in-browser editor ("online machine"): edit the component and its usage, the preview rebuilds as you type.
 *  Sandpack bundles in the browser, so it works on the static export with no server. */
export default function LiveEditor({ id, component, usage, lang }: { id: string; component: string; usage: string; lang: "ts" | "js" }) {
  const [run, setRun] = useState(0);
  const ext = lang === "ts" ? "tsx" : "js";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const comp = component.replace(/(["'(])\/(media|glass)\//g, `$1${origin}/$2/`);
  const app = usage.replace(/from "@\/components\/dui\/[^"]+"/, `from "./${id}"`);
  const files = {
    [`/App.${ext}`]: { code: app, active: true },
    [`/${id}.${ext}`]: { code: comp },
    "/styles.css": { code: "html,body{margin:0;background:#0A0A0B;color:#F5F5F7;font-family:Manrope,system-ui,sans-serif}#root{min-height:100vh;display:grid;place-items:center;padding:16px}#root>.up-stage{width:100%}", hidden: true },
  };
  return (
    <div className="dx-editor">
      <div className="dx-editor__bar">
        <span>Edit <code>App.{ext}</code> or <code>{id}.{ext}</code>. The preview rebuilds as you type.</span>
        <button type="button" className="dx-ghost" onClick={() => setRun((r) => r + 1)}>Reset editor</button>
      </div>
      <SandpackProvider key={`${run}-${lang}`} template={lang === "ts" ? "react-ts" : "react"} theme="dark" files={files}
        customSetup={{ dependencies: { "framer-motion": pkg.dependencies["framer-motion"], react: pkg.dependencies.react, "react-dom": pkg.dependencies["react-dom"] } }}
        options={{ recompileMode: "delayed", recompileDelay: 400, initMode: "lazy" }}>
        <SandpackLayout className="dx-editor__layout">
          <SandpackCodeEditor showTabs showLineNumbers showInlineErrors wrapContent={false} closableTabs={false} style={{ height: 640 }} />
          <SandpackPreview showOpenInCodeSandbox showRefreshButton style={{ height: 640 }} />
        </SandpackLayout>
      </SandpackProvider>
    </div>
  );
}
