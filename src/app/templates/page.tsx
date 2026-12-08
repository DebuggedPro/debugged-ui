import InnerNav from "@/components/InnerNav";
import TemplatesIndex from "@/components/templates/TemplatesIndex";

export const metadata = { title: "Templates · DUI", description: "Daily SOP dashboard templates for 21 industries, built from DUI components." };

export default function TemplatesPage() {
  return (<><InnerNav /><TemplatesIndex /></>);
}
