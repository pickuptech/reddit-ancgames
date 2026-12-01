# Splotch: a daily color puzzle for Reddit

## Overview

**Splotch** is a small daily puzzle game that runs directly inside a Reddit post. Each day, the app posts a new puzzle to your subreddit. Players see a target color and a board of 16 color tiles, and must find the **three tiles that average out to the target color** in as few guesses as possible.

### What it does

- **Posts a new puzzle every day, automatically.** A new puzzle appears shortly after midnight New York time (Eastern). Moderators don't need to do anything day to day.
- **Gives everyone the same puzzle.** All players in the subreddit get the same colors on a given day, so results can be compared fairly.
- **Keeps a leaderboard for each puzzle.** Players who solve it are ranked by how few guesses they needed. Players also see their own rank, even when they're outside the top 10.
- **Lets players share results without spoilers.** Players can share a result such as *"Splotch #12 3/5 🟨🟨🟩"* or post it as a comment on the puzzle with one tap. The colors are never revealed.

### How a puzzle works

1. The big swatch at the top is the target color.
2. Select 3 of the 16 tiles and press **Submit**.
3. Any tile that is one of the ingredients becomes **hollow** and stays selected. Tiles you've submitted before become **circles**.
4. Swap out the wrong tiles and submit again. Once you've found at least one ingredient, a smaller swatch shows the average of what you've found so far.
5. You win when all 3 are hollow. You have **5 guesses**; if you run out, the ingredients are revealed.

Each guess adds a pip under the board: green when all 3 were right, yellow when some were, red when none were.

### Critical operational notes

- **The daily post is automatic.** When the app is first installed, it immediately creates the first puzzle post. After that, a new post is created every day shortly after **12:00 AM Eastern Time**. The app never creates two posts for the same day, even if a moderator also uses the manual menu option.
- **Players must be logged in to play.** Logged-out visitors can see the puzzle, but can't submit guesses.
- **Guesses are checked on the server.** The answer is never sent to the player's device until the game ends, and each player gets one game per puzzle with at most 5 guesses.
- **Progress follows the player.** A player's guesses are saved on the server, so they can continue on another device.
- **"Post result as comment" posts as the player.** The comment appears under the player's own Reddit username. Each player can do this only once per puzzle.
- **Leaderboard ties** are broken by time: whoever solved it first ranks higher.
- **Each post keeps its own leaderboard.** Older puzzle posts stay playable, and their leaderboards stay in place.
- **There are no settings to configure.** The app works the same way in every subreddit, and the post time (Eastern midnight) is fixed.
- **Data stored:** For each puzzle, the app stores each player's guesses, their username for the leaderboard if they solved it, whether they've posted a result comment, and counts of players and solvers. It stores nothing else about users.

---

## For moderators: installing and running Splotch

### Install the app

1. Go to the Splotch app page on the Reddit Developer Platform (developers.reddit.com/apps/ancgames-splotch).
2. Click **Install** and choose the subreddit you moderate.
3. That's it. The app immediately creates today's puzzle post in your subreddit.

### Daily posts

You don't need to do anything. Each day, shortly after midnight Eastern, a new post titled **"Splotch #N - daily color puzzle"** appears, where N counts up by one each day in your subreddit.

### Create today's puzzle manually (optional)

1. Open your subreddit.
2. Open the subreddit's **mod tools / three-dot menu** (`...`).
3. Choose **"Post today's Splotch puzzle"**.

If today's puzzle already exists, you'll see *"Today's puzzle already exists"* and be taken to it. Otherwise it's created. You can't create a duplicate this way.

> Note: If you **delete** today's post, the app still remembers that today's puzzle was created, so this menu option takes you back to the deleted post. A fresh post appears automatically at the next midnight Eastern.

### Uninstall

Uninstall from your subreddit's installed apps page on developers.reddit.com. No new daily posts are created after that.

---

## For developers: building and deploying

### What it's built with

- [Devvit](https://developers.reddit.com/) (Reddit's Developer Platform), using Devvit Web
- React + Tailwind CSS for the game screens
- Hono for the small server API
- Redis (provided by Devvit) for guesses, leaderboards and daily post tracking

### Requirements

- **Node.js 24 or newer**
- A Reddit account connected to [developers.reddit.com](https://developers.reddit.com/)
- A test subreddit that you moderate. The config uses `r/ancgames_splotch_dev`; change `dev.subreddit` in `devvit.json` to use your own.

### Set up

```bash
npm install
npm run login        # log the Devvit CLI into your Reddit account
```

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts a live playtest in your test subreddit. Changes rebuild and reload automatically. |
| `npm run build` | Builds the client and server into `dist/`. |
| `npm run test:unit` | Runs the puzzle logic tests. |
| `npm run test:types` | Type-checks the project. |
| `npm run lint` | Lints the source code. |
| `npm run deploy` | Type-checks, lints, and uploads a new version of the app. |
| `npm run launch` | Deploys, then submits the app for Reddit's review so it can be published. |

### How it's organized

```
src/
  client/    Game screens shown inside the Reddit post
    splash.tsx    Preview card shown in the feed (puzzle #, color, status, Play button)
    game.tsx      Full game: board, guesses, result panel, leaderboard
  server/    Runs on Reddit's servers
    routes/api.ts        /api/init, /api/guess, /api/leaderboard, /api/comment
    routes/scheduler.ts  Daily post job (cron: shortly after midnight Eastern)
    routes/triggers.ts   Creates the first post when the app is installed
    routes/menu.ts       "Post today's Splotch puzzle" moderator menu item
    core/                Guess storage, leaderboard, daily post creation
  shared/    Code used by both sides
    puzzle.ts     Color generation and guess scoring
    result.ts     Spoiler-free share/comment text
    time.ts       Eastern-time day boundaries and countdown
```

### Implementation notes

- **Puzzles are generated from their number.** `generatePuzzle(n)` always returns the same board for the same number, and the 3 ingredients always average exactly to the target color. Boards aren't stored; they're rebuilt from the number whenever needed.
- **The answer stays on the server.** `/api/init` sends only the target color and tiles. `/api/guess` scores each guess and reveals the answer once the game is over. Guesses are written in a Redis transaction so a double-submit can't skip or duplicate a guess.
- **Puzzle numbers are per subreddit.** Each installation keeps its own counter, so Splotch #1 in one subreddit can be a different day from Splotch #1 in another.
- **The daily schedule** (`devvit.json`) runs at 04:01 and 05:01 UTC. That covers midnight Eastern in both standard and daylight-saving time. The second run does nothing, because post creation happens only once per Eastern calendar date.
- **Permissions used:** Redis (data storage) and Reddit API with `user` scope (to read the player's username and post result comments as the player).
