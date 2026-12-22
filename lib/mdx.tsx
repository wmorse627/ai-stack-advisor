import type { ComponentPropsWithoutRef, ComponentType } from "react";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { remarkSafeMdx } from "./mdx-safety.mjs";

type Components = Record<string, ComponentType<never>>;

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;

function ArticleLink({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
  if (!SAFE_HREF.test(href)) return <span>{children}</span>;
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      {...rest}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export function ScrollTable(props: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Comparison table">
      <table {...props} />
    </div>
  );
}

/** Compiles one post body to a React element at build time. */
export async function renderMdx(source: string, components: Components) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkSafeMdx],
    rehypePlugins: [rehypeSlug],
  });
  return (
    <Content
      components={
        { a: ArticleLink, table: ScrollTable, ...components } as unknown as Parameters<
          typeof Content
        >[0]["components"]
      }
    />
  );
}
