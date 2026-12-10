import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ conteudo }: { conteudo: string }) {
  return (
    <div className="prosa">
      <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml
        components={{
          a: ({ href, children }) => {
            const externa = Boolean(href && /^https?:/.test(href));
            return <a href={href} {...(externa ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}>{children}</a>;
          },
          img: ({ src, alt }) => <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" />,
        }}>
        {conteudo}
      </ReactMarkdown>
    </div>
  );
}
