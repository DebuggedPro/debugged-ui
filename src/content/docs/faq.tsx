import Link from "next/link";

const QA: [string, React.ReactNode][] = [
  ["Is DUI free?", <>Yes. Every component and template on this site is free to use in your own and your clients&apos; projects.</>],
  ["Do I need to install a DUI package?", <>No. A component is a source file in your project. The CLI copies it in, or you paste it yourself. The only dependency is framer-motion.</>],
  ["Does it work with Tailwind?", <>Yes, alongside it. DUI does not use Tailwind classes: each file carries plain CSS scoped under <code>.up-stage</code>, so it never fights your utility classes or your reset.</>],
  ["TypeScript or JavaScript?", <>Both. Pick one in Preferences (the sliders icon) and every code sample, the source and the live editor follow it. The CLI writes JavaScript when <code>components.json</code> has <code>&quot;tsx&quot;: false</code>.</>],
  ["Which frameworks?", <>Anything that renders React 18 or newer: Next.js, Vite, Remix, React Router and Astro islands. See <Link href="/docs/installation#frameworks">Frameworks</Link>.</>],
  ["Can I change a component after copying it?", <>Yes. That is the point: it is your code. For most changes you do not even need to, because the settings cover wording, timing, colour, shape and behaviour.</>],
  ["Are the components accessible?", <>They use native buttons, inputs and roles, label their controls, support the keyboard and keep focus rings. Effects stay decorative. Test them in your own context like any UI.</>],
  ["Why does the live editor need the internet?", <>It runs Sandpack in your browser, which loads React and framer-motion from a CDN the first time. The rest of the site works offline once loaded.</>],
  ["Where do the pictures in Liquid Gallery come from?", <>From <code>/media</code> and <code>/glass</code> on this site. When you copy the component, put your own pictures in those folders or change the paths.</>],
  ["Can I use the dashboard templates in production?", <>Yes. They are complete screens with mock data. Swap the data for your API. See <Link href="/docs/templates#copy">Copy or use a template</Link>.</>],
  ["Who makes DUI?", <>Nitin Kanish. Ideas and bug reports are welcome: <a href="mailto:nitin.kanish@debugged-pro.com">nitin.kanish@debugged-pro.com</a>.</>],
];

export default function Faq() {
  return (
    <div className="dx-faq">
      {QA.map(([q, a]) => (
        <details key={q}><summary>{q}</summary><div>{a}</div></details>
      ))}
    </div>
  );
}
