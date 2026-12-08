import DocArticle from "@/components/site/DocArticle";
import Intro from "@/content/docs/intro";
import "./docs.css";

export const metadata = { title: "Introduction · DUI docs", description: "What DUI is, how it is organised and how to use it." };

export default function Page() {
  return <DocArticle slug=""><Intro /></DocArticle>;
}
