# Frontend Assignment: "What do I do first?"

This repository is a redesigned version of the All Work production dashboard for Wyrd Media Labs.

The original screen displayed 50 jobs across 5 clients with equal visual importance. This redesign makes overdue work, blocked jobs, and today's priorities easier to identify.

All names, clients, and brands in this repository are fictional and come from the provided dataset.

## The 3 Questions

A person opening this screen at 10 AM should be able to answer:

1. **Which jobs are overdue?** See the overdue count immediately and identify late work.
2. **What is blocked, and who owns it?** Find blocked jobs together with their assigned owners.
3. **What should I work on first today?** Identify urgent and overdue jobs from the prioritised section.

## Design Decisions

### What I changed

- **Added a summary overview:** Four cards highlight overdue, blocked, due-today, and in-progress work.
- **Grouped blocked work:** Created a dedicated section showing blocked jobs, client and brand details, and owners.
- **Prioritised urgent and overdue work:** Added a "Start with these" section so important jobs are visible without scanning the full table.
- **Kept the complete work table:** All 50 original work items and their required information remain accessible.
- **Grouped client and brand information:** Displayed them together to provide better context.
- **Added search and filters:** Users can search jobs, clients, brands, and owners and filter by client, status, and priority.
- **Kept navigation separate:** Workspace and client navigation remain in the sidebar rather than competing with the main dashboard.

### What I grouped, moved, or removed

- Grouped blocked jobs together to make work that cannot move forward immediately visible.
- Moved urgent and overdue work into a dedicated priority section near the top.
- Moved summary information above the complete work table.
- Reduced the visual emphasis of secondary navigation and detailed work information.
- No original work items or required data fields were removed.

## Features

- Real data from the provided JSON files.
- Four dashboard summary cards.
- Blocked work section with owner details.
- Prioritised work section.
- Search across job IDs, titles, clients, brands, and owners.
- Functional client, status, and priority filters.
- Clear filters functionality.
- Empty search state.
- Light and dark themes with theme persistence.
- Responsive laptop and mobile layouts.
- Normal state with 50 jobs.
- Overloaded state with 250 jobs (5x the original dataset).

## The Data

The dashboard uses the original provided data:

- `data/work-items.json`: Contains the current date and 50 work items, including ID, title, client, brand, type, status, priority, owners, and due date.
- `data/people-and-clients.json`: Contains team-member information and client-to-brand mappings.

The `today` value in `work-items.json` is treated as the source of truth for overdue and due-today calculations.

The supplied date is `2026-11-20`.

The original data structure has been preserved. No additional data fields were required.

## Run It

No installation or build step is needed. This project uses HTML, CSS, and JavaScript.

From the project folder, run:

```bash
python -m http.server 8000
```

Alternatively:

```bash
python3 -m http.server 8000
```

Or:

```bash
npx serve .
```

Then open:

`http://localhost:8000`

Opening `index.html` directly using `file://` will not load the JSON data because browsers restrict fetch requests from local files.

## Testing

The following scenarios were tested locally:

| Test | Result |
|---|---|
| Normal state (50 jobs) | Passed |
| Client filter | Passed |
| Search by job ID and brand | Passed |
| Status filter | Passed |
| Priority filter | Passed |
| Clear filters | Passed |
| Dark and light themes | Passed |
| Theme persistence after refresh | Passed |
| Empty search state | Passed |
| Overloaded state (250 jobs) | Passed |
| Mobile responsiveness | Passed |
| Horizontal overflow on mobile | No overflow observed |

### Overloaded State

To test the 5x dataset, open:

`http://localhost:8000/?load=5x`

This displays 250 work items using the original dataset repeated five times, with unique IDs for duplicated records.

## AI Usage Note

AI tools were used as development assistance for:

- Brainstorming the three key dashboard questions and information hierarchy.
- Assistance with HTML, CSS, and JavaScript implementation.
- Reviewing search, filtering, summary calculations, and responsive behaviour.
- Preparing the testing checklist and README documentation.

The implementation was reviewed and tested locally against the supplied data and assignment requirements.

## How to Submit

- **GitHub Repository:** https://github.com/muzammil-ja/wyrd-frontend-assignment
- **Live Link:** To be added after deployment.

