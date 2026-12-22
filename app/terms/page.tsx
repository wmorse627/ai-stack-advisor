import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, GOVERNING_LAW, OPERATOR_NAME, SITE_NAME, siteUrl } from "@/lib/site";

// This page is a plain-language starting point, not legal advice. Have it
// reviewed for your business and location, and update LAST_UPDATED whenever
// the wording changes. Business details come from data/site.json.
const LAST_UPDATED = "December 22, 2026";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that apply when you use ${SITE_NAME}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const domain = siteUrl().replace(/^https?:\/\//, "");

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-[-0.03em] text-brand-deep sm:text-5xl">
        Terms of Service
      </h1>
      <p className="mt-4 text-sm text-muted">Last updated {LAST_UPDATED}</p>

      <div className="article mt-8">
        <p>
          These terms apply to your use of {SITE_NAME} at {domain} (the &ldquo;site&rdquo;), which
          is run by {OPERATOR_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the site you
          agree to them. If you do not agree, please do not use the site.
        </p>

        <h2>What the site provides</h2>
        <p>
          {SITE_NAME} publishes comparisons of software products to help you decide what to buy.
          The content is general information. It is not professional, legal, financial or
          technical advice, and it does not take your particular circumstances into account.
        </p>
        <p>
          Software vendors change their prices, plans and features often. Each article shows the
          date it was last updated, and details may have changed since. Confirm the current price
          and terms on the vendor&rsquo;s own website before you buy.
        </p>

        <h2>Affiliate links</h2>
        <p>
          Some links on the site are affiliate links. If you sign up for a product through one, we
          may earn a commission at no extra cost to you. Our{" "}
          <Link href="/disclosure">disclosure page</Link> explains how this works and how
          comparisons are researched and written.
        </p>

        <h2>Products and sites we link to</h2>
        <p>
          We do not sell, operate or control the products we write about. When you follow a link
          and sign up with a vendor, your agreement is with that vendor, under its terms and
          privacy policy. We are not responsible for a vendor&rsquo;s product, pricing, billing,
          support or conduct, or for the content of any other site we link to.
        </p>

        <h2>Accuracy</h2>
        <p>
          We work to keep the site accurate and say where our information comes from, but we
          provide the site &ldquo;as is&rdquo; and do not guarantee that it is complete, current
          or free of errors. If you spot a mistake, please tell us so we can correct it.
        </p>

        <h2>Our content and other companies&rsquo; names</h2>
        <p>
          The articles, design and other original material on the site belong to us or our
          licensors. You may read, link to and quote short passages with credit and a link back.
          Please do not copy articles in bulk, republish them, or scrape the site to build a
          competing service.
        </p>
        <p>
          Product names, company names and logos mentioned on the site belong to their owners. We
          use them only to identify the products being compared. Unless an article says otherwise,
          a mention does not mean the company sponsors or endorses the site.
        </p>

        <h2>Acceptable use</h2>
        <p>
          Do not use the site in a way that breaks the law, interferes with how it works, attempts
          to gain access to systems you are not authorised to use, or misrepresents your
          connection to us.
        </p>

        <h2>Newsletter</h2>
        <p>
          If you subscribe to the newsletter, we use your email address to send you new
          comparisons. You can unsubscribe at any time using the link in any email. Our{" "}
          <Link href="/privacy">privacy policy</Link> explains what we collect and why.
        </p>

        <h2>Limits on our liability</h2>
        <p>
          To the fullest extent the law allows, we are not liable for any indirect, incidental or
          consequential loss, or for any loss of profit, revenue or data, that results from using
          the site or relying on its content, including a decision to buy or not buy a product.
          Nothing in these terms limits liability that cannot legally be limited.
        </p>

        <h2>Changes to these terms</h2>
        <p>
          We may update these terms from time to time. The date at the top of the page shows when
          they last changed. Continuing to use the site after a change means you accept the
          updated terms.
        </p>

        {GOVERNING_LAW ? (
          <>
            <h2>Governing law</h2>
            <p>
              These terms are governed by the laws of {GOVERNING_LAW}, without regard to its
              conflict-of-law rules.
            </p>
          </>
        ) : null}

        {CONTACT_EMAIL ? (
          <>
            <h2>Contact</h2>
            <p>
              Questions about these terms can be sent to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
