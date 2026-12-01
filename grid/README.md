# Grid: a daily path puzzle for Reddit

## Overview

**Grid** is a small daily puzzle game that runs directly inside a Reddit post. Each day, the app posts a new board to your subreddit. Players draw a path from a **start** tile to an **end** tile, and the goal is to make that path as **long** as possible. The more tiles the path passes through, the higher the score.

### What it does

- **Posts a new puzzle every day, automatically.** A new board appears shortly after midnight New York time (Eastern). Moderators don't need to do anything day to day.
- **Gives everyone the same board.** All players in the subreddit get the same puzzle on a given day, so scores can be compared fairly.
- **Keeps a leaderboard for each puzzle.** Each puzzle post has its own top-10 leaderboard. Players also see their own rank, even when they're outside the top 10.
- **Lets players share results without spoilers.** Players can share a short result such as *"Grid #12: I connected 31 tiles. Can you beat it?"* or post it as a comment on the puzzle with one tap. The board and the path are never revealed.
- **Lets players keep trying.** Players can replay as often as they like, and only their best score counts.

### Who it's for

- **Subreddit communities** that want a light, daily activity that brings people back each day and starts conversation in the comments.
- **Moderators** who want that activity without extra work. Once the app is installed, it runs itself.
- **Players** on desktop or mobile who want a quick puzzle that takes a minute or two. Players tap or drag tiles with a finger or mouse.

### How a puzzle works

The board is a grid of 6 columns by 11 rows. It contains:

| Tile | Meaning |
|---|---|
| **Start** | Your path begins here (near the top of the board). |
| **End** | Your path must finish here (near the bottom of the board). |
| **Block** | You can't pass through these tiles. Each board has 5. |
| **Grid** | Open tiles you can use. |
| **Path** | Tiles you've already drawn through. |

Rules:

1. Start at the start tile.
2. Each next tile must be directly next to the current one: up, down, left or right. Diagonal moves aren't allowed.
3. You can't use a blocked tile or use any tile twice.
4. You must reach the end tile to finish.
5. Your score is the number of tiles in your path, counting both start and end. Higher is better.

### Critical operational notes

- **The daily post is automatic.** When the app is first installed, it immediately creates the first puzzle post. After that, a new post is created every day shortly after **12:00 AM Eastern Time**. The app never creates two posts for the same day, even if a moderator also uses the manual menu option.
- **Players must be logged in to save a score.** Logged-out visitors can view the post, but their scores aren't saved and they can't appear on the leaderboard.
- **Scores are checked on the server.** Every finished path is checked by the app's server before it's accepted, so invalid or made-up scores are rejected.
- **"Post best score as comment" posts as the player.** The comment appears under the player's own Reddit username. Each player can do this only once per puzzle.
- **Leaderboard ties** are broken by time: whoever reached the score first ranks higher.
- **Each post keeps its own leaderboard.** Older puzzle posts stay playable, and their leaderboards stay in place.
- **Unfinished paths are saved on the player's device.** A player who leaves partway through will find their path where they left it, as long as they come back on the same device and browser.
- **There are no settings to configure.** The app works the same way in every subreddit, and the post time (Eastern midnight) is fixed.
- **Data stored:** For each puzzle, the app stores players' best scores, their usernames for the leaderboard, and whether they've posted a score comment. It stores nothing else about users.

---

## For moderators: installing and running Grid

### Install the app

1. Go to the Grid app page on the Reddit Developer Platform (developers.reddit.com/apps/ancgames-grid).
2. Click **Install** and choose the subreddit you moderate.
3. That's it. The app immediately creates today's puzzle post in your subreddit.

### Daily posts

You don't need to do anything. Each day, shortly after midnight Eastern, a new post titled **"Grid #N - daily path puzzle"** appears, where N counts up by one each day in your subreddit.

### Create today's puzzle manually (optional)

If you want to make sure today's puzzle exists (for example, if you removed the post by accident or want to check that the app is working):

1. Open your subreddit.
2. Open the subreddit's **mod tools / three-dot menu** (`...`).
3. Choose **"Post today's Grid puzzle"**.

If today's puzzle already exists, you'll see the message *"Today's puzzle already exists"* and be taken to it. Otherwise it's created, and you'll see *"Created today's puzzle."* You can't create a duplicate this way.

> Note: If you **delete** today's post, the app still remembers that today's puzzle was created, so this menu option takes you back to the deleted post. A fresh post appears automatically at the next midnight Eastern.

### Moderating puzzle posts

Puzzle posts are normal Reddit posts. You can pin, lock, remove or approve them, and moderate their comments, the same way as any other post.

### Uninstall

Uninstall from your subreddit's installed apps page on developers.reddit.com. No new daily posts are created after that.

---

## For players: how to play

1. **Find today's post.** Look for *"Grid #N - daily path puzzle"* in the subreddit. The post preview shows the puzzle number, your best score (if you've played), how many people have played, and the top score.
2. **Tap "Play"** (or **"Beat your score"** if you've played before). The game opens full-size.
3. **Read the rules.** The first time, a "How to play" box explains the rules and the tile colors. You can open it again any time with the **ⓘ** button in the top corner.
4. **Draw your path.**
   - **Tap** a tile next to the end of your path to add it, or **drag** your finger or mouse across tiles.
   - **Tap any tile already on your path** to undo back to that point.
   - Press **Reset** to clear your path and start over.
   - Your current score (path length) is shown above the board.
5. **Reach the end tile.** Your score is saved automatically the moment you reach the end tile. You'll see either **"New best!"** or your score next to your best.
6. **After finishing**, you can:
   - **Share**: opens your device's share menu (or copies the result to your clipboard) with a spoiler-free message.
   - **Try again**: clears the board so you can look for a longer path. Only your best score is kept.
   - **Post best score as comment**: adds a comment with your result to the puzzle post under your username (once per puzzle).
   - **See the leaderboard**: the top 10 players, plus your own rank if you're not in the top 10.
   - **See the countdown** to the next board.

**Tip:** The shortest path is easy. The challenge is winding through as much of the board as you can while still reaching the end.

---

## For developers: building and deploying

This section is for people who want to run, change or publish the app's code. Moderators and players can skip it.

### What it's built with

- [Devvit](https://developers.reddit.com/) (Reddit's Developer Platform), using Devvit Web
- React + Tailwind CSS for the game screens
- Hono for the small server API
- Redis (provided by Devvit) for scores, leaderboards and daily post tracking

### Requirements

- **Node.js 24 or newer**
- A Reddit account connected to [developers.reddit.com](https://developers.reddit.com/)
- A test subreddit that you moderate. The config uses `r/ancgames_grid_dev`; change `dev.subreddit` in `devvit.json` to use your own.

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

### Deploy steps

1. `npm run test:unit` to make sure the puzzle logic passes.
2. `npm run deploy` to upload a new version.
3. Install or update the app in your test subreddit and check it there.
4. `npm run launch` to submit for public listing.

### How it's organized

```
src/
  client/    Game screens shown inside the Reddit post
    splash.tsx    Preview card shown in the feed (puzzle #, stats, Play button)
    game.tsx      Full game: board, score, result panel, leaderboard
  server/    Runs on Reddit's servers
    routes/api.ts        /api/init, /api/submit, /api/leaderboard, /api/comment
    routes/scheduler.ts  Daily post job (cron: shortly after midnight Eastern)
    routes/triggers.ts   Creates the first post when the app is installed
    routes/menu.ts       "Post today's Grid puzzle" moderator menu item
    core/                Score storage, leaderboard, daily post creation
  shared/    Code used by both sides
    puzzle.ts     Board generation and path rules
    time.ts       Eastern-time day boundaries and countdown
```

### Implementation notes

- **Puzzles are generated from their number.** `generatePuzzle(n)` always returns the same board for the same number, and the app checks that the end tile can always be reached. Boards aren't stored; they're rebuilt from the number whenever needed.
- **Puzzle numbers are per subreddit.** Each installation keeps its own counter, so Grid #1 in one subreddit can be a different day from Grid #1 in another.
- **The daily schedule** (`devvit.json`) runs at 04:01 and 05:01 UTC. That covers midnight Eastern in both standard and daylight-saving time. The second run does nothing, because post creation happens only once per Eastern calendar date.
- **Permissions used:** Redis (data storage) and Reddit API with `user` scope (to read the player's username and post score comments as the player).
