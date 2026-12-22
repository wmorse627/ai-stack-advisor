import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, OPERATOR_NAME, SITE_NAME } from "@/lib/site";

// This page describes what the site does as built. It is a starting point,
// not legal advice. If you add analytics, advertising or anything else that
// collects data, update this page to say so, and update LAST_UPDATED.
const LAST_UPDATED = "December 22, 2026";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `What ${SITE_NAME} collects, why, and the choices you have.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-[-0.03em] text-brand-deep sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-4 text-sm text-muted">Last updated {LAST_UPDATED}</p>

      <div className="article mt-8">
        <p>
          {SITE_NAME} is run by {OPERATOR_NAME}. This page explains what information the site
          collects when you use it and what happens to it. The short version: you can read
          everything here without giving us any personal information.
        </p>

        <h2>What we collect</h2>
        <h3>Your email address, if you subscribe</h3>
        <p>
          If you sign up for the newsletter, we collect the email address you enter. We use it
          only to send you new comparisons. It is stored with the email service we use to send
          the newsletter. Every email includes an unsubscribe link, and you can ask us to delete
          your address at any time.
        </p>

        <h3>Standard server logs</h3>
        <p>
          Like almost every website, our hosting provider records technical details of each
          request, such as IP address, browser type, the page requested and the time. These logs
          are used to keep the site running and secure.
        </p>

        <h3>What we do not do</h3>
        <ul>
          <li>We do not ask you to create an account.</li>
          <li>We do not sell or rent personal information.</li>
          <li>We do not set advertising cookies on this site.</li>
        </ul>

        <h2>Affiliate links and other websites</h2>
        <p>
          Some links on the site are affiliate links. When you click one, you leave {SITE_NAME}{" "}
          and the vendor or its affiliate network may set a cookie or use a tracking link so that
          a resulting purchase can be credited to us. That tracking happens on their sites under
          their privacy policies, not ours. We receive commission reports, which do not tell us
          who you are. See our <Link href="/disclosure">disclosure page</Link> for more.
        </p>

        <h2>Your choices</h2>
        <p>
          You can unsubscribe from the newsletter at any time. Depending on where you live, you
          may also have the right to ask what personal information we hold about you and to have
          it corrected or deleted.
          {CONTACT_EMAIL ? " To make a request, use the contact address below." : ""}
        </p>

        <h2>Children</h2>
        <p>
          The site is written for business buyers and is not directed at children. We do not
          knowingly collect personal information from children.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If what we collect or how we use it changes, we will update this page and the date at
          the top.
        </p>

        {CONTACT_EMAIL ? (
          <>
            <h2>Contact</h2>
            <p>
              Privacy questions and requests can be sent to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
