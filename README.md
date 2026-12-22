# Saffron Capital · KYC prototype

Concept prototype. All names, companies and data are fictional. Photos: Unsplash, used for illustration only; the people shown are not affiliated with this project.

A clickable prototype of client onboarding checks (KYC, "know your customer") for Saffron Capital, a fictional investment fund. Four roles share one page: switch between them with the chips at the top. What one role does is visible to the others. An application submitted on a phone appears in the officer's queue, and the officer's decision reaches the phones.

## Roles

| # | Role | Who | Device | Screens |
|---|---|---|---|---|
| 1 | Layla | individual investor, Abu Dhabi | phone, 390×844 | 31 |
| 2 | James | representative of Hudson Ridge Capital, New York | phone, 390×844 | 25 |
| 3 | Emily | beneficial owner of Hudson Ridge Capital, New York | phone, 390×844 | 23 |
| 4 | Omar Haddad | KYC officer of the fund | desktop, 1440×900 | 6 |

## What to try

1. **Layla** — go through the checklist and submit. Omar gets a new application, and a counter appears on his chip.
2. **James** submits the company application, **Emily** submits hers as a beneficial owner. The company appears in Omar's queue only after both.
3. **Omar** opens an application, requests a document from Layla, clears the sanctions false positive for Hudson Ridge Capital and approves. James and Emily see the decision on their phones.

Each role keeps its screen and entered data when you switch. Form fields fill with sample values on click, so a flow can be clicked through without typing.

## Prototype controls

A panel at the bottom right, marked "Not part of the app". Collapsed by default. It holds:

- arrows and screen thumbnails to jump to any screen (browsing only: jumping does not submit or approve anything);
- a shortcut for the officer's decision and, for Omar, "Fill queue with sample data";
- **Start over**, which resets all four roles;
- "Sent to the fund": what the shared store currently holds.

## Style Guide

`/style-guide.html`, linked at the top right. Opens in a new tab. Logo, pattern, colours, typefaces and the components used in the prototype, rendered from the same code.

## Run locally

Requires Node.js 20.19+ or 22.12+ (Vite 8).

    npm ci --ignore-scripts
    npm run dev

Open http://localhost:5173, Style Guide at http://localhost:5173/style-guide.html.
Checks: `npm run typecheck`, `npm run build` (output in `dist/`).

All data lives in page memory and is not sent anywhere. Reloading the page resets everything. Search engines are asked not to index the pages (`noindex`).

## Stack

React 19.3, TypeScript 6.0, Vite 8.4, Tailwind CSS 4.3, shadcn/ui components on Radix UI, lucide-react icons, class-variance-authority, clsx, tailwind-merge, tw-animate-css. Exact versions are in `package.json`.

## Structure

| Path | What's inside |
|---|---|
| `src/App.tsx` | header with role chips, device frames, role switching |
| `src/prototype/` | shared store, roles, prototype controls, sample values |
| `src/flows/layla/`, `james/`, `emily/`, `officer/` | each role's screens, data and navigation |
| `src/components/ui/` | shadcn/ui components |
| `src/components/mobile/`, `phone/`, `desktop/`, `splash/` | shared screen blocks, device frames, Saffron splash |
| `src/data/mock-data.json` | single source of fictional data for the apps and the console |
| `src/style-guide/` | Style Guide page |
| `src/brand.css` | brand colours and fonts on top of the shadcn theme (`src/tokens.css`) |
| `public/avatars/` | role photos (Unsplash) |
| `public/thumbs/` | screen thumbnails for the prototype controls: scaled-down screenshots of this prototype, some showing the Unsplash photos |
| `public/mock-docs/` | fictional documents, each marked as a sample |
| `public/fonts/` | Amiri and Tajawal |

## Licenses and credits

- UI components in `src/components/ui/` — shadcn/ui, MIT License (`src/components/ui/LICENSE.md`).
- Fonts Amiri and Tajawal — SIL Open Font License 1.1 (`public/fonts/OFL-Amiri.txt`, `public/fonts/OFL-Tajawal.txt`).
- Photos in `public/avatars/` and the thumbnails in `public/thumbs/` that show them — Unsplash License.
