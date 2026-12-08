import CodeBlock from "@/components/site/Code";

/** Code sample with highlight and a copy button. Children are trimmed. */
export const Code = ({ children, title }: { children: string; title?: string }) => <CodeBlock code={children.trim()} title={title} />;
