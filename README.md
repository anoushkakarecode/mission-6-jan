# Mission 6 Jan

A 12-hours-a-day study timer counting down to exam day, with Agni, a flame coach who hypes you up in three tones: sweet, tough love and toxic.

Plain HTML, CSS and JavaScript. No install, no build step, no Claude tokens.
(https://anoushkakarecode.github.io/mission-6-jan/)
## Files

| File | What it does |
| --- | --- |
| `index.html` | The page layout |
| `style.css` | Midnight focus colours and layout |
| `app.js` | Timer, Pomodoro, targets, subjects, calendar, sounds, chat |
| `agni-brain.js` | Agni's offline brain: keyword-matched replies in all three tones |

## Run it

Double-click `index.html`. It opens in your browser and works offline (fonts load from Google when you're online and fall back to system fonts when you're not).

## Chat: offline or free AI

- **Offline brain (default):** Agni replies from built-in lines. It recognises things like "mann nahi kar raha", "phone", "neend", "break", "darr", "plan" and "roast my progress", and uses your real numbers.
- **Free AI (optional):** get a free key at https://aistudio.google.com/apikey, open "Connect a free AI" under "Talk to Agni" and paste it. The key is stored only in your browser, never in these files. If the free limit runs out, Agni falls back to the offline brain on its own.

## Your data

Progress (hours, targets, subjects, streak) is saved in your browser's storage. That means:

- It stays when you refresh or close the tab.
- It doesn't follow you to another browser or device. Use **Export backup** and **Import backup** at the bottom of the page to move it.
- Clearing browser data wipes it, so export a backup now and then.

## Put it online (free)

To open it from your phone too, host the folder on GitHub Pages:

1. Create a new repository on GitHub and upload these four files (or `git push` them).
2. In the repository, go to **Settings → Pages**, set the source to the `main` branch and the root folder, and save.
3. After a minute, it's live at `https://<your-username>.github.io/<repo-name>/`.

Progress is still saved per browser, so the phone and laptop keep separate logs unless you move a backup between them.
