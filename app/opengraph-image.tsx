import { OG_SIZE, matchupImage } from "@/lib/og";

export const alt = "AI Stack Advisor: side-by-side comparisons of AI and SaaS tools";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return matchupImage("This tool", "That tool", "Which should you pay for?");
}
