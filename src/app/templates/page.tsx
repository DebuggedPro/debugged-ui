import InnerNav from "@/components/InnerNav";
import TemplatesIndex from "@/components/templates/TemplatesIndex";

export const metadata = { title: "Templates · DUI", description: "Daily dashboard templates for 21 industries. Six layouts: a ledger, a queue, a board, a day book, Xyroo and Focus." };

export default function TemplatesPage() {
  return (<><InnerNav /><TemplatesIndex /></>);
}
