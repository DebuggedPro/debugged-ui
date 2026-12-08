import DocsShell from "@/components/site/DocsShell";
import AllComponents from "@/components/site/AllComponents";

export const metadata = { title: "Components · DUI", description: "Every DUI component, grouped by what it does. Open one to tune it live and copy the code." };

export default function Page() {
  return (<DocsShell wide><AllComponents /></DocsShell>);
}
