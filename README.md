# Maaz Ahmad · Portfolio V2

From the V2 worktree, run `npm run dev` with Node 22 and visit [the local preview](http://127.0.0.1:4174/). The site has no runtime packages, remote fonts or analytics. No install step is required.

Run `npm run build` to copy the site into `dist/`. Publish only that folder on a static host. The site uses relative URLs and works under a subdirectory.

## Why the computer is there

Click the computer to enter a desktop with five launchers. The power button changes the lighting. Sound is off until enabled. Press **Ctrl+K** or **Cmd+K** for the terminal, then type `work`. The prompt accepts a fixed set of local navigation commands. It never executes shell input.

Visitors who prefer to scan can go straight to the résumé, change the grid to a list, or open a project. The browser remembers the layout on that device when local storage is available.

| Direct link | Try it | Engineering decision |
| --- | --- | --- |
| `#tracediff` | Filter the sample checkout traces | Decide which fields matter before comparing branches |
| `#volid` | Type in the editor, then pause | Preview immediately and batch writes after a pause |
| `#onlydraw` | Move the shapes by tapping, dragging or using arrow keys | Keep a connector attached as its endpoints move |

The demos use sample data. TraceDiff compares canonical strings on a seven-node tree. Volid previews HTML and CSS in a sandbox and saves drafts in local storage until reset. OnlyDraw shares board snapshots between local tabs that opt in. It does not merge simultaneous edits. Each project links to its full application and repository.

## Updating the portfolio

- Edit the introduction, work cards, profile and contact links in `index.html`. The playgrounds are in `assets/labs.js` and the desktop is in `assets/desktop.js`.
- Edit the project stories, links and interactive behavior in `app.js`. Keep the project keys and hashes in sync with the work cards.
- Replace `assets/Maaz-Ahmad-Resume.pdf` when the résumé changes. The current public-facing version omits the original street address and phone number.
- The artwork is generated for this site. If the computer illustration changes, realign the overlay in `.screen` in `styles.css`. The local typefaces are Inter, IBM Plex Mono and Caveat. Their licenses are in `assets/fonts/`.

## Before publishing

Read the first-person project notes in Maaz’s voice and confirm the contact links. The most useful additional evidence would be a small real trace pair for TraceDiff, a short clip of a Volid edit reaching the browser preview, and a two-person OnlyDraw session. Remove credentials and private data from any capture.

To check a change, open a project directly by hash, follow **Next project**, and close it. Check browser Back and Forward, the terminal’s command history, the mobile menu, the keyboard focus indicator, reduced motion, the email copy action and the résumé links. Test at 320 px as well as desktop width.
