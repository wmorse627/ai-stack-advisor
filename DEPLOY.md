# Deploy checklist

Three things have to exist before the site runs itself: a GitHub repository
holding this code, four GitHub secrets for the daily workflow, and a Vercel
project that deploys the repository. Allow about 20 minutes.

## 1. Get the code into a new GitHub repository

1. On GitHub, create a new **empty** repository (no README, no .gitignore, no
   license). A private repository works.

2. Put the code in it, one of two ways.

   **From the Claude workspace.** Tell Claude the repository name
   (`your-username/your-repo`) and ask it to push this project there. Claude
   needs GitHub connected with write access to that repository.

   **From your own computer.** Download the project zip, unzip it, and from
   inside the folder run:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit: AI Stack Advisor"
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```

3. Confirm the default branch is `main`. The workflow commits new posts to
   `main`.

## 2. Add the GitHub secrets

In the repository: **Settings → Secrets and variables → Actions → New
repository secret**. Add each of these by exact name.

| Secret | Required | What it is |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | Claude API key from console.anthropic.com. Writes the articles and social summaries. |
| `TAVILY_API_KEY` | Yes | Search API key from app.tavily.com. Each run makes 7 advanced searches. |
| `SITE_URL` | Yes | Your live address with no trailing slash, for example `https://www.aistackadvisor.com`. Used for links in social posts and for the build check. |
| `SOCIAL_WEBHOOK_URL` | No | A webhook (Zapier, Make, n8n, Buffer) that receives `{ title, url, summary, image_prompt }` as JSON. Leave it out and the sharing step skips itself. |

Then check **Settings → Actions → General → Workflow permissions**. The
workflow asks for write access itself, but if your account or organization
restricts it, select "Read and write permissions" here.

## 3. Deploy to Vercel

1. At vercel.com choose **Add New → Project** and import the GitHub
   repository. Vercel detects Next.js; leave the build settings alone.
2. Before the first deploy, open **Environment Variables** and add:
   - `SITE_URL`: the same value as the GitHub secret. The sitemap, robots.txt
     and canonical links are built from it.
   - `NEWSLETTER_WEBHOOK_URL` (optional): where the signup form sends
     `{ email }`. Until you set it, the form tells visitors signups are not
     open yet rather than pretending to save the address.
3. Deploy. If you add a custom domain afterwards, update `SITE_URL` in both
   Vercel and GitHub to match, then redeploy.

Vercel redeploys on every push to `main`, including the workflow's daily
commit. That redeploy is what makes a new post, and its sitemap entry, go live.

## 4. Paste in your affiliate links

Open `data/affiliates.json` and replace each `YOUR_LINK_HERE` with your real
affiliate link for that tool. Commit the change.

Buttons read the link from this file every time the site builds, so:

- one edit updates every button in every post for that tool, including posts
  already published;
- while a link is still `YOUR_LINK_HERE`, that tool's buttons go to the
  vendor's own website and are not labelled as affiliate links.

## 5. Test the engine once by hand

1. In the repository open **Actions → Daily Engine → Run workflow**.
2. The run takes a few minutes. It should end with a commit named
   `Publish: <Tool> vs <Competitor>: Which is Better in <year>?`.
3. Vercel deploys that commit. Open the new post on the live site and read it
   before you rely on the schedule.

After that the workflow runs by itself at 14:00 UTC every day and publishes
one queued tool per run.

## 6. Tell Google

In Google Search Console, add the site and submit
`https://YOUR-DOMAIN/sitemap.xml`. `robots.txt` already points to it.

## How the daily run works

| Step | What happens | If it fails |
| --- | --- | --- |
| Research | Takes the first `"queued"` item and searches for current pricing, features and reviews of both tools. | Nothing is published. The item stays queued. |
| Write | Claude writes the article from that research. The script rejects drafts that are too short, lack the table, verdict or buttons, claim hands-on testing, or do not compile, and asks again (up to 3 drafts). | Nothing is published. The item stays queued. |
| Build check | Runs `npm run build` with the new post. | Nothing is committed, so the live site is untouched. |
| Commit | Pushes the new `.mdx` file and the updated `affiliates.json` to `main`. | The run fails and shows the error. |
| Share | Sends the social payload to `SOCIAL_WEBHOOK_URL`. | The post is already live. Only the sharing step is marked failed. |

## Things to know

- **The two sample posts will be replaced.** They cover items 1 and 2 in the
  queue, which are still `"queued"`, so the first two runs rewrite them from
  fresh research. To keep the hand-written versions, change those two items to
  `"published"` in `data/affiliates.json` before the first run.
- **Read what gets published.** Articles are written only from search results
  and checked for structure, but an automated pipeline can still repeat a
  mistake from a source or misread a pricing page. Skim new posts, especially
  prices, and fix the `.mdx` file directly if something is off.
- **The queue ends.** With 15 tools, the queue is empty after 15 runs and the
  workflow then does nothing. Add more objects to `data/affiliates.json` with
  `"status": "queued"` to keep it going. For a new tool, also add its website
  to `data/official-sites.json` under the same `id`.
- **GitHub pauses schedules on quiet repositories.** Scheduled workflows are
  disabled after 60 days without repository activity. The daily commit counts
  as activity while the queue has items.
- **Model.** The scripts use `claude-sonnet-5-6`. To change it, add a
  repository variable or secret named `ANTHROPIC_MODEL` and pass it in the
  workflow's `env` block.
- **Affiliate program terms.** Some programs restrict comparison content,
  bidding on brand terms, or how links are disclosed. Check each program's
  terms for the tools in your list.

## Running it locally

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev                  # the site at http://localhost:3000
npm run engine:publish       # publish the next queued tool
npm run engine:distribute    # share it, if SOCIAL_WEBHOOK_URL is set
npm run build                # the same check the workflow runs
```
