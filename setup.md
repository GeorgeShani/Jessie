# Setting Up and Hosting Jessie on EC2

A practical guide to **building the workshop Discord server and putting Jessie on an Amazon EC2 server so she runs 24/7**, in the same spirit as the TSU GP Bot guide, but specific to this project:

- **one project**: Jessie (Bun + discord.js + SQLite + Vercel AI SDK + OpenAI)
- **private repo**: the code lives in a private GitHub repository, and the server gets read-only access to it
- **from Windows**: commands on your own computer are PowerShell; commands on the server are Linux (Ubuntu)
- **safe updates**: pushing to `main` deploys automatically, and a bad push rolls itself back

Throughout, replace these placeholders:

| Placeholder | Meaning | Example |
|---|---|---|
| `PUBLIC_IP` | the instance's public IPv4 address | `3.71.20.15` |
| `YOUR_KEY.pem` | the key pair file you download from AWS | `jessie.pem` |
| `GeorgeShani/Jessie` | your GitHub account / repository | — |

---

# 1. What You Are Deploying

Jessie is **one long-running process**:

```text
bun run src/index.ts
```

When it starts, it:

1. loads `config/server-config.json` and checks it (a typo fails immediately, with the path of the mistake)
2. opens `data/jessie.sqlite` (AI usage counters, "reminder already sent" markers, a badge audit trail)
3. connects **to** Discord and registers its slash commands in your server
4. loads her application emojis (falls back to Unicode if one is missing)
5. waits for commands, mentions and your ✅ reactions, calling OpenAI to answer questions

```text
                 ┌─────────────────────────────┐
                 │  EC2 instance (Ubuntu)      │
                 │                             │
                 │  systemd                    │
                 │   └── bun run src/index.ts  │
                 │        ├── data/jessie.sqlite  ← counters + markers (rebuildable)
                 │        └── .env             │  ← secrets
                 └──────────────┬──────────────┘
                                │ outbound HTTPS / WebSocket only
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
       Discord Gateway     OpenAI API      GitHub (git pull,
                                           public student repos for /precheck)
```

**Where the real data lives.** Badges are Discord **roles**, homework is **forum posts**, progress is "which roles does this person have". The server is the database. Jessie's SQLite file only holds counters and markers, so losing it is an inconvenience, not a disaster.

---

# 2. Why a Discord Bot Is the Easy Case for EC2

A website waits for people to connect *to* it. A Discord bot works the other way around: it connects *out* to Discord and keeps that connection open.

| EC2 topic | Needed? | Why |
|---|---|---|
| HTTP/HTTPS ports (80/443) | ❌ | nothing connects to the bot |
| Reverse proxy, domain, TLS certificate | ❌ | no web traffic |
| Elastic IP | ❌ | the address may change; nothing depends on it |
| Public IPv4 | ✅ | needed for outbound internet in a default VPC and for you to SSH in |
| SSH (port 22) | ✅ | only for **you**, only from **your** IP |
| Swap | ✅ | cheap insurance on a small instance |
| A service manager (systemd) | ✅ | keeps the bot alive after crashes and reboots |

Avoid serverless (Lambda, scale-to-zero): a Discord bot must hold its connection open all the time.

---

# 3. Before You Start

- [ ] an AWS account with billing set up
- [ ] the GitHub CLI signed in on your PC (`gh auth status`)
- [ ] an OpenAI API key (platform.openai.com → API keys)
- [ ] a Discord server for the workshop (you are the owner), plus ideally a **second, empty test server** to rehearse in
- [ ] Bun installed on your PC (`bun --version` should print `1.4.4`)

---

# 4. Step 1 — The Discord Developer Portal

[discord.com/developers/applications](https://discord.com/developers/applications) → **New Application** → name it `Jessie`.

## 4.1 Bot token

**Bot** → **Reset Token** → copy it. This is `DISCORD_BOT_TOKEN`. Treat it like a password: never commit it, never paste it in Discord.

## 4.2 Privileged intents

**Bot** → **Privileged Gateway Intents**:

| Intent | Setting | Why |
|---|---|---|
| **Server Members Intent** | **ON** | Jessie sees who joins and gives them the **Student** role automatically |
| **Message Content Intent** | **ON** | Jessie reads what students write after @mentioning her, and follow-ups in threads |
| Presence Intent | off | not needed |

If either of the two is off, the bot refuses to start with `Used disallowed intents`. Jessie prints the fix when she sees it.

## 4.3 Emojis

**Emojis** page → upload Jessie's six emojis (named `JessieThinking`, `JessieHappy`, `JessieCoding`, `JessieCelebrating`, `JessieStartled`, `JessieWaving`) plus the later set (`JessieSad`, `JessieSleepy`, `JessieTrophy`, `JessieRocket`, `JessieSearching`, `JessieThumbsUp`, `JessieLightbulb`, `JessieOops`, `JessieBug`). They are **application emojis**: they belong to the app, work in any server, and need **no** extra permission.

Those are the names `config/server-config.json` looks for first; the older `jessie_*` snake_case and long names still work. Renaming keeps the ID. **You don't have to**: `config/server-config.json` accepts both the short names and the long names you uploaded under, and matches either exactly or by its beginning (the portal shows long names truncated).

`bun run setup --apply` also **copies every application emoji into the server** as an ordinary server emoji (same name), so students can use them in the emoji picker and as reactions. Jessie keeps using her own application emojis in her messages; the copies are only for people. It needs the **Create Expressions** permission on her role (the invite link `setup` prints includes it) and free emoji slots (a server has 50 to begin with). Re-running adds only what's missing and never deletes or renames anything. If you add an emoji in the portal later, run `bun run setup --apply` again.

After the token is in `.env` (next step), check how they resolve:

```powershell
bun run emojis:list
```

Every key should show `✓`. A `✗` means Jessie will use a Unicode fallback (🤔 😊 💻 🎉 ⚠️) for that one, which is fine but not as nice.

## 4.4 The invite link — don't write it by hand

Discord only lets a bot hand out permissions it holds itself, and Jessie's channel permissions give students things like **Connect** and **Speak**. So her role needs exactly the permissions her channel layout hands out, no more, and **never Administrator**. `bun run setup` computes that set and prints a ready-made invite link, so you don't have to guess. For reference, it currently requests:

```text
Manage Roles, Manage Channels, View Channels, Send Messages, Send Messages in Threads,
Create Public/Private Threads, Read Message History, Add Reactions, Embed Links,
Attach Files, Connect, Speak, Stream, Use Voice Activity
```

---

# 5. Step 2 — Local Setup and the Private Repository

Do this **on your PC**, in PowerShell.

## 5.1 Configure and check

```powershell
cd "C:\Users\HP\Desktop\Coding by George S\Jessie"
bun install
copy .env.example .env
```

Open `.env` and fill in the three required values:

```env
DISCORD_BOT_TOKEN=...
DISCORD_GUILD_ID=...        # Discord → User Settings → Advanced → Developer Mode on; right-click your server → Copy Server ID
OPENAI_API_KEY=...
```

Everything else in `.env.example` is optional and the defaults are sensible. Then:

```powershell
bun run typecheck
bun test
```

Both must pass before anything leaves your PC; the server runs the same two checks before every deploy.

## 5.2 Check that no secrets are about to be committed

This is the most important check in the whole guide.

```powershell
git init -b main
git add .
git status
```

The list must **not** contain `.env`, `data/` or `node_modules/`. Confirm Git is ignoring them on purpose:

```powershell
git check-ignore -v .env data node_modules
```

Each line should name the `.gitignore` rule that ignores it. If `.env` is **not** listed, stop and fix `.gitignore` before committing.

> If a secret is ever pushed by mistake, deleting the file later does not remove it from Git history. Reset the Discord token (Developer Portal → Bot → Reset Token) and the OpenAI key, then update `.env`.

## 5.3 Commit and create the private repository

```powershell
git commit -m "Initial commit: Jessie"
gh repo create Jessie --private --source . --remote origin --push
gh repo view GeorgeShani/Jessie --json visibility
```

Expected: `{"visibility":"PRIVATE"}`.

---

# 6. Step 3 — Build the Discord Server

Jessie builds the roles, channels, permissions and the welcome message from `config/server-config.json`. **Run it against your test server first.**

What you get:

- **A public server.** Everyone who joins can read every channel except `#instructor-notes`. There is no verify step.
- **The Student role, automatically.** Jessie gives it to everyone who joins through your invite link (and catches up on anyone who joined while she was offline, each time she starts). It is what lets people post, react and join the voice room, so removing it mutes someone. You and any bots never get it.
- **Emoji names.** Categories and channels are named like `👋 Welcome` and `📣┃announcements`. These are ordinary Unicode emojis: Discord doesn't allow custom emojis in channel names.
- **Coloured roles.** Instructor (pink, listed separately), Student (blurple), Bot (grey) ten different colours for the badges (`S1`...`S10`), and **Graduate** (green, listed separately), which Jessie gives automatically to a student who holds all ten badges.

## 6.1 Invite Jessie

```powershell
bun run setup
```

If Jessie isn't in the server yet, this prints a message with the invite link. Open it, pick the server, accept. Run the command again.

## 6.2 Dry run, then apply

`bun run setup` on its own **writes nothing**. It lists what would change:

```text
🤖 Logging in...
🔌 Connected to "Node.js & Back-End" — 🔍 dry run, nothing will be written

➕ role "Student" (#5865F2)
➕ category "👋 Welcome"
➕ #📌┃start-here (text) in 👋 Welcome
...
🔍 34 change(s) would be made. Re-run with --apply to make them.
```

(`➕` create, `✏️` change, `🗑️` delete, `⚠️` needs your attention, `💤` will happen later.)

When it looks right:

```powershell
bun run setup --apply
```

Run it a second time: it should say `✅ Nothing to do — the server already matches the config`. `setup` **never deletes** anything, so channels and roles you add by hand survive every re-run. Re-run it any time after editing the config:

- change an **emoji** in the config → the existing channel or category is **renamed** (never duplicated);
- change a role **colour** → the existing role is recoloured;
- change a role's **name** → a new role is created, so rename it in Discord instead (for the badge renames of the 14 Nov 2026 revision, `bun run migrate` does exactly that: see §6.2c).

## 6.2b Starting over: `teardown`

To rebuild from scratch (typically on your test server), delete what setup created, then run setup again:

```powershell
bun run teardown                                  # dry run: lists what would be deleted
bun run teardown --apply --confirm=YOUR_SERVER_ID # deletes it
bun run setup --apply
```

It only removes roles, channels and categories named in `config/server-config.json` (plus the verify channel and Verified role of the first version). **Anything you made by hand survives**, bot-managed roles and `@everyone` are never touched, and a category is only removed when nothing else is left in it. **Deleting a channel deletes its messages and forum posts, and there is no undo**, which is why `--apply` also needs your server's ID typed out in `--confirm`. Don't run it on the live server once students have submitted homework.

## 6.2c Upgrading an existing server (the 14 Nov 2026 revision)

The revision has ten sessions instead of eight, renames **S3 · Module Builder** to **S3 · File Handler** and **S8 · Shipped** to **S10 · Shipped**, adds new **S8 · Gatekeeper** and **S9 · Safety Net** badges, and adds the **Collab Room** voice channel. Roles are matched by exact name, so a plain `setup` would create a second "S10 · Shipped" and leave students' earned badges on the old role. If an earlier nine-session version was already applied, the closing badge is called `S9 · Shipped` on your server; `migrate` renames that one to `S10 · Shipped` instead (either way, in place). `migrate` renames the existing roles in place instead, so everyone keeps the badges they already have. Run the three steps in this order:

```powershell
bun run migrate                # dry run: what would be renamed
bun run migrate --apply        # rename the roles in place
bun run setup                  # dry run: what is still missing
bun run setup --apply          # creates the new badges, #session-9 and #session-10, Collab Room, the Collab Room rules
```

Then restart the bot (on the server: `sudo systemctl restart jessie`, or push the code and let auto-deploy do it) so `/faq`, `/badge` and the reminders know about sessions 9 and 10.

- `migrate` writes nothing without `--apply`, and never deletes. It reports each rename as `renamed`, `already` done, `missing` (nothing to rename, setup will create it), `conflict` (both the old and the new name exist: merge them by hand, then re-run) or `blocked` (Jessie's role sits below that role; see §6.3). It exits with an error code on `conflict` or `blocked`.
- If you ran `setup --apply` first by mistake, setup refuses to create a duplicate badge and tells you to run `migrate`; if a duplicate already exists, move the students to one role and delete the other.
- Optional, by hand: Server Settings → Overview → System Messages Channel → `#general-chat`.

## 6.3 Two things only you can do

1. **Role order.** Server Settings → Roles → drag **Jessie's role above `Student`, the badge roles and `Graduate`**. Discord won't let a bot assign roles that sit above its own, and without this she can't give joiners the Student role. Setup warns about it (`⚠️` lines) if it's wrong.
2. **Give yourself the Instructor role.** You are the owner, so Jessie already treats you as the Instructor, but the role is what shows next to your name and what other teaching staff would get.

## 6.4 Session dates

Open `config/server-config.json` and fill in each session's `"date": "YYYY-MM-DD"` (and optionally `"time": "18:00"`) once the slot with Miranda is confirmed. Dates are in the `timezone` field (`Asia/Tbilisi`). Reminders, the **session kit** and the date-based badge fallback all read them. Until you do, Jessie logs a one-line warning and those features sit idle; everything else works.

**The session kit** (the one idea, the homework and the "you're done when" line, posted and pinned in `#session-N`) goes out once per session: `kitDelayMinutes` (default 70) after the session's start `time`, or at `kitHour` (default 20:00) if the session has no `time`. Both are at the top of `config/server-config.json`. A kit missed because Jessie was down is posted the next day; older ones are never back-filled. `/kit session` posts one by hand.

**Pinning needs the Pin Messages permission.** Existing servers were invited without it, so `bun run setup` warns that Jessie's role is missing `PinMessages`. Re-invite her with the link it prints (this adds the permission to her role without kicking her), or pin the kits yourself; without it the kit is still posted.

## 6.5 The student invite link

Discord puts a new member in **the channel their invite was created for**. So `bun run setup --apply` also makes one **permanent, unlimited** invite whose channel is `#general-chat`, and prints it:

```text
👋 Student invite link — everyone who joins with it lands in #general-chat:
https://discord.gg/xxxxxxxx
```

- Share **that** link with students. They arrive in `#general-chat`, get the **Student** role within a second or two, and the welcome message and `#announcements` are right above.
- Need the link again later? `bun run invite` prints it (and creates one only if there isn't a permanent invite on `#general-chat`). It never piles up duplicates.
- **Invites die with the channel they point at.** After a `teardown` every old link stops working: send the new one.
- Invites made by hand from another channel (for example "Invite People" while looking at `#announcements`) land people in that channel instead. Make them from `#general-chat`, or just use the link above.

---

# 7. Step 4 — Launch the EC2 Instance

AWS Console → **EC2** → **Launch instance**.

| Setting | Value |
|---|---|
| Region | one close to you, e.g. `eu-central-1` (Frankfurt) |
| Name | `jessie` |
| AMI | **Ubuntu Server — latest LTS — 64-bit (Arm)** |
| Instance type | **`t4g.small`** (2 vCPU, 2 GiB, Graviton) |
| Key pair | **Create new** → name `jessie` → type **ED25519** → **.pem** → download |
| Auto-assign public IP | **Enable** |
| Security group | Create new; **exactly one** inbound rule: `SSH`, port `22`, source **My IP** |
| Storage | **16 GiB gp3** |

Why `t4g.small`: Jessie idles at a few hundred MB, but `bun install` and the type-check before each deploy briefly use much more. Arm instances are cheaper than the same-size x86 ones and Bun runs natively on Arm. (`t4g.micro` also works with swap, with little headroom.)

Do **not** add HTTP, HTTPS or any other inbound rule: Jessie needs no inbound traffic at all.

The key file can't be downloaded again. Move it somewhere permanent:

```powershell
mkdir $HOME\.ssh -Force
Move-Item "$HOME\Downloads\jessie.pem" "$HOME\.ssh\jessie.pem"
```

Launch, open the instance page and copy its **Public IPv4 address** (`PUBLIC_IP`).

---

# 8. Step 5 — Connect from Windows

Windows OpenSSH refuses keys that other users can read:

```powershell
icacls "$HOME\.ssh\jessie.pem" /inheritance:r
icacls "$HOME\.ssh\jessie.pem" /grant:r "$($env:USERNAME):(R)"
ssh -i "$HOME\.ssh\jessie.pem" ubuntu@PUBLIC_IP
```

The username on Ubuntu AMIs is `ubuntu`. Answer `yes` to the host prompt the first time.

Optional shortcut — add to `$HOME\.ssh\config`:

```text
Host jessie
    HostName PUBLIC_IP
    User ubuntu
    IdentityFile ~/.ssh/jessie.pem
```

Then `ssh jessie` is enough. The public IP can change if you **stop** and **start** the instance (a reboot keeps it); if SSH suddenly fails, check the current IP in the console.

---

# 9. Step 6 — Prepare the Server

Everything from here runs **on the server** (after `ssh`), unless stated otherwise.

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y git unzip          # unzip is needed by the Bun installer
```

**Swap** — disk space the OS can borrow as overflow memory, so a spike during `bun install` slows things down instead of killing the process (`Killed`):

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```

You should see a `Swap: 2.0Gi` line.

**Bun**, pinned to the same version you use locally so `bun.lock` behaves identically:

```bash
curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.4"
source ~/.bashrc
bun --version      # expect 1.4.4
```

---

# 10. Step 7 — Read-Only Access to the Private Repo

A private repository can't be cloned anonymously. The server gets its own credential, a **deploy key**: an SSH key that can read **one** repository and nothing else. If the server were ever compromised, the attacker could read this repository but could not push to it or touch your other repos.

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N "" -C "jessie EC2 deploy key"
cat >> ~/.ssh/config <<'EOF'
Host github.com
    IdentityFile ~/.ssh/github_deploy
    IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
cat ~/.ssh/github_deploy.pub
```

Copy the line that starts with `ssh-ed25519` (the **public** half, safe to share). Register it on GitHub: repository → **Settings** → **Deploy keys** → **Add deploy key**, title `EC2 jessie`, **leave "Allow write access" unchecked**.

Or from your PC, after saving the line to `$HOME\Downloads\github_deploy.pub`:

```powershell
gh repo deploy-key add "$HOME\Downloads\github_deploy.pub" --repo GeorgeShani/Jessie --title "EC2 jessie"
```

Test from the server (answer `yes` to the host prompt):

```bash
ssh -T git@github.com
```

The greeting names the **repository** (`Hi GeorgeShani/Jessie!`), not your user. That is how you know it's a deploy key.

---

# 11. Step 8 — Clone and Install

```bash
cd ~
git clone git@github.com:GeorgeShani/Jessie.git jessie
cd jessie
bun install --frozen-lockfile
```

`--frozen-lockfile` installs exactly the versions in `bun.lock` and fails instead of silently changing them. The folder must be `/home/ubuntu/jessie`, because the service file points there.

---

# 12. Step 9 — Secrets: Create `.env` on the Server

`.env` is not in the repository, by design:

```bash
cd ~/jessie
nano .env
```

```env
DISCORD_BOT_TOKEN=...
DISCORD_GUILD_ID=...
OPENAI_API_KEY=...
```

Save with `Ctrl+O`, `Enter`; exit with `Ctrl+X`. Then lock it down:

```bash
chmod 600 .env
```

```text
Secrets (never commit, never paste in Discord):  DISCORD_BOT_TOKEN, OPENAI_API_KEY, GITHUB_TOKEN
Configuration (harmless):                        DISCORD_GUILD_ID, OPENAI_MODEL, AI_DAILY_LIMIT, ...
```

Optional settings are listed in `.env.example`. A few worth knowing:

| Setting | Default | What it does |
|---|---|---|
| `AI_DAILY_LIMIT` | `15` | AI requests per student per day (you are exempt) |
| `AI_PRICE_INPUT_PER_M`, `AI_PRICE_OUTPUT_PER_M` | none | optional USD per 1M tokens, only so `/usage` can show a rough cost (an upper bound: cached input is counted in full) |
| `AI_COOLDOWN_SECONDS` | `8` | minimum gap between one student's AI requests |
| `OPENAI_MODEL` | `gpt-6.1-sol` | switch to a cheaper model here without touching code |
| `GITHUB_TOKEN` | none | optional read-only token to raise GitHub's rate limit for `/precheck` |

---

# 13. Step 10 — The One-Bot Rule

```text
One bot token  =  one running copy
```

If Jessie runs on your PC **and** on EC2 with the same token, both receive every message and both answer: duplicate replies and doubled OpenAI costs. Before starting her on EC2, stop every local copy (close the terminal running `bun run start`, and make sure no background session is still running it). Running `bun run setup` or `bun run emojis:list` beside her is fine: they are short-lived and never answer messages.

---

# 14. Step 11 — Run It as a Service

Running `bun run start` in an SSH session stops the bot when you disconnect. **systemd** starts her at boot, restarts her if she crashes, and collects her logs. The repository already contains `deploy/jessie.service`:

```ini
[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/jessie
ExecStart=/home/ubuntu/.bun/bin/bun run src/index.ts
Restart=always
RestartSec=10
KillSignal=SIGTERM
TimeoutStopSec=20
```

- `ExecStart` uses the **full path** to Bun, because systemd doesn't read `~/.bashrc`
- `WorkingDirectory` is where Bun finds `.env` and `data/`
- `KillSignal=SIGTERM` + `TimeoutStopSec` let Jessie close her Discord connection and database cleanly on every restart

```bash
cd ~/jessie
sudo cp deploy/jessie.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now jessie
```

---

# 15. Step 12 — Verify

Never assume it worked because a command finished. Check each layer.

```bash
systemctl status jessie           # Active: active (running)
journalctl -u jessie -f           # follow the log; Ctrl+C to stop
```

A healthy start looks like:

```text
✅ Logged in as Jessie#1234; 12 slash commands registered in "Node.js Workshop". Model: gpt-6.1-sol (AI on).
```

Then in Discord:

1. Jessie is **online**, and `#instructor-notes` shows *Jessie is online · `abc1234`* (the commit that's running).
2. Join with a test account through your invite link → it gets the **Student** role within a second or two, can read everything except `#instructor-notes`, and can post.
3. `/faq session:2` replies; `/progress` replies only to you.
4. `/ask question: Why does Promise.then run before setTimeout?` replies in a few seconds. Try one in Georgian.
5. @mention her in `#general-chat`: the 🤔 emoji appears while she thinks, then she replies. Then **reply to someone's code or error message** with just `@Jessie why?`: her answer should be about that message. Reply to her answer *without* mentioning her: she should carry on the conversation. Do the same with a public `/ask` answer. Also try tagging her by picking the **bot** from the autocomplete, then the **"Jessie" role**, then typing `@Jessie` by hand: all three should work.
6. Create a post in `#homework` as a student (start it with "S1 — ..."), then react ✅ as yourself → the matching badge is awarded and Jessie celebrates in the thread.
7. `/recap session:1` posts into `#instructor-notes`.
8. `/kit session:1` posts and pins the session 1 kit in `#session-1`; `/homework session:1` shows it privately.
9. `/pending` lists the submission from step 6 (until you ✅ it); inside that `#homework` post, `/draft-feedback` drops a draft into `#instructor-notes` (the student needs a public GitHub link in their post).
10. `/usage` shows the requests you just made.

Survives a reboot:

```bash
sudo reboot
```

Wait a minute, reconnect, and check `systemctl status jessie` again.

---

# 16. Step 13 — Automatic Updates

The normal workflow:

```text
change code on your PC  →  bun run typecheck && bun test  →  git push  →  the server deploys it
```

## What a deploy does

`deploy/update.sh` checks GitHub. If there are new commits it:

1. fast-forwards the checkout,
2. runs `bun install --frozen-lockfile`, `bun run typecheck` and `bun test` — **while the old bot is still running**,
3. restarts the service and waits up to a minute for the `Logged in as` line in the log.

**If any step fails, it rolls back.** It resets the checkout to the previous commit, reinstalls, restarts the old code if it had already been stopped, and exits non-zero so the failure is visible. A bad push therefore costs you nothing: type errors, failing tests, a broken install and a bot that crashes on start are all caught. (This is stricter than the TSU GP Bot's script, which had no rollback.)

## Updating by hand

```bash
cd ~/jessie
bash deploy/update.sh            # only if GitHub has something new
bash deploy/update.sh --force    # run the whole pipeline even if nothing changed
```

## Updating automatically

Install a systemd **timer** once, and the server runs `deploy/update.sh` every 5 minutes. After that, `git push` is all it takes:

```bash
cd ~/jessie
sudo bash deploy/install-auto-deploy.sh
```

Before installing, it checks that the bot service, Bun, passwordless `sudo` and the deploy key all work without a prompt, so the timer can't fail silently. The timer runs as `ubuntu`, not root.

| Task | Command |
|---|---|
| See what deploys did | `journalctl -u jessie-deploy -n 50` |
| Watch live | `journalctl -u jessie-deploy -f` |
| When it runs next | `systemctl list-timers jessie-deploy.timer` |
| Check every 10 minutes instead | `sudo DEPLOY_INTERVAL=10min bash deploy/install-auto-deploy.sh` |
| Turn it off | `sudo bash deploy/install-auto-deploy.sh --remove` |

With automatic deploys on, **anything pushed to `main` that passes the checks goes live within 5 minutes**. Don't push mid-session unless you mean it: a deploy restarts Jessie for a few seconds.

## Never edit code on the server

Edit on your PC, push, update. If files were changed on the server, `update.sh` refuses to deploy and says so. Look with `git status`, move the change to your PC if you need it, then discard it on the server with `git checkout -- .`.

This also applies to `config/faq.json` and the curriculum in `knowledge/`: change them in the repo. `/faq-draft` writes only into `#instructor-notes`, for you to copy across.

---

# 16b. Session Recordings → Google Drive → Discord

This part runs on **your PC**, not on the server: the recording is a file on your computer. After each session, one command uploads it to Google Drive and puts the link in Discord:

```powershell
bun run recording
```

It lists your newest recordings, you pick one, it uploads (resumable, with progress), then adds a **🎥 Recording** line to that session's kit message in `#session-N` and posts once in `#announcements`. Run it again for the same session and it updates the link instead of repeating the post.

## One-time setup

**1. rclone** (the upload tool): `winget install Rclone.Rclone`, then reopen your terminal. Check with `rclone version`. If a script can't find it, put the full path of `rclone.exe` in `.env` as `RCLONE_PATH`.

**2. Connect your Google Drive.** Run `rclone config` (not `rclone authorize`; that one is for machines without a browser) and answer:

```text
n                 New remote
name>             gdrive
Storage>          drive          (Google Drive; type the word or its number)
client_id>        (Enter)
client_secret>    (Enter)
scope>            3              "Access to files created by rclone only"
service_account_file>  (Enter)
Edit advanced config>  n
Use web browser to automatically authenticate?>  y
```

A browser opens: sign in with the Google account whose Drive should hold the recordings and click Allow. Then answer `n` to "Configure as a Shared Drive", `y` to keep the remote, `q` to quit. (Prompt wording varies a little between rclone versions; the answers above are the ones that matter.) Scope 3 is the safe one: rclone can only see files it created itself.

Check it works:

```powershell
rclone lsd gdrive:
```

**2b. Already made the Drive folder yourself? Use it.** Put its link in `.env` and point the remote at its root:

```env
RCLONE_REMOTE=nodejs-workshops-drive:
DRIVE_FOLDER=https://drive.google.com/drive/folders/XXXXXXXXXXXXXXXXXXXXXXXX
```

Scope **3** can't see a folder you created by hand, so this needs the rclone remote to have **full Drive access (scope 1)**. If you already finished `rclone config` with 3: run `rclone config`, choose `e` (edit) → your remote → change `scope` to `1`, then re-authorize in the browser (or `rclone config reconnect nodejs-workshops-drive:`). The trade-off: that sign-in token (stored in `%APPDATA%\rclone\rclone.conf` on your PC) can reach your whole Drive, not just one folder. Jessie only ever touches the folder you name, and `DRIVE_FOLDER` stops rclone from looking anywhere else, but keep that file private. If you'd rather not grant that, stay on scope 3, leave `DRIVE_FOLDER` out, and let the tool create its own folder (then share it once).

Set the folder's own sharing to "Anyone with the link → Viewer" yourself: everything uploaded into it inherits that.

**3. Tell Jessie where OBS saves files.** In `.env` on your PC:

```env
RECORDINGS_DIR=C:\Users\HP\Videos
```

(Optional: `RCLONE_REMOTE=gdrive:Node.js Workshop recordings` is the default Drive folder.)

**4. Record as MP4.** OBS → Settings → Output → Recording Format → **mp4**. Drive previews MKV poorly. (If a file is already MKV: OBS → File → Remux Recordings.)

**5. First run.** `bun run recording --dry` shows the plan without uploading. The first real run creates the Drive folder and prints its link. **Open it once and set Share → General access → "Anyone with the link" → Viewer.** Every recording uploaded there inherits that, and the link is only posted in your private Discord.

## After each session

1. Stop recording in OBS.
2. `bun run recording` → pick the file → `y`. A one-hour recording is a few hundred MB to a couple of GB, so allow some minutes. If it's interrupted, run the same command again.
3. Done. Students find it on the kit message in `#session-N`. Drive may need a few minutes after upload before the video plays; the message says so.

Options: `bun run recording "D:\path\file.mp4"` for a specific file, `--session 3` if it's not the latest session, `--yes` to skip questions, `--dry` to preview, `--no-discord` to upload only.

It posts using Jessie's token from your local `.env`, so it works without the bot running. The recording contains students' voices: tell them at the start of session 1 that sessions are recorded.

---

# 17. Backups

```text
data/jessie.sqlite    ← AI usage counters, reminder markers, badge audit trail
```

Everything that matters is already safe elsewhere: the code is in GitHub, **badges are Discord roles**, homework is in Discord forum posts. If `jessie.sqlite` is lost, the worst case is that today's AI counters reset and a reminder might post a second time. No manual backup is needed for that.

If you want one anyway:

```powershell
ssh jessie "sudo systemctl stop jessie && tar czf ~/jessie-data.tgz -C ~/jessie data && sudo systemctl start jessie"
scp jessie:~/jessie-data.tgz "$HOME\Desktop\jessie-data.tgz"
```

---

# 18. Costs

Two separate bills:

```text
AWS bill     = instance hours + EBS disk + public IPv4 address
OpenAI bill  = tokens used by /ask, mentions, /precheck, /recap, /draft-feedback
               (watch it with /usage; OpenAI's usage page is the source of truth)
```

Check current prices on the AWS pricing pages for your region; they change. A `t4g.small` running for the five weeks of the series is a small, bounded cost.

Set a budget alert before anything else:

```text
AWS Console → Billing and Cost Management → Budgets → Create budget → Monthly cost budget
```

On the OpenAI side, set a monthly usage limit at platform.openai.com → Settings → Limits. Jessie also protects the budget herself: each student has a **daily cap** and a **cooldown**, and the whole curriculum sits in a fixed prompt prefix that OpenAI can cache between requests. To lower cost further, set `OPENAI_MODEL` to a cheaper model in `.env` and `sudo systemctl restart jessie`.

---

# 19. Common Failure Modes

## `Used disallowed intents` in the logs, bot never comes online
A privileged intent is off. Developer Portal → your app → **Bot** → **Privileged Gateway Intents** → enable **Server Members Intent** *and* **Message Content Intent** → **Save Changes**. Then `sudo systemctl restart jessie`.

## `/ask` works but Jessie never answers a message, a tag or a reply (and says nothing)
**She has lost her `Bot` role.** Every channel denies `@everyone` the right to post; the `Bot` role is what lets Jessie post. Slash commands (`/ask`, `/faq`, ...) bypass channel permissions, so they keep working while every normal reply silently fails. It happens if someone deletes the role or takes it off her (re-inviting her after a kick can also do it).

- Since this version, at start-up she **puts the role back herself** if it exists, and logs `⚠️ I can't post in ...` for any channel she can't use (`journalctl -u jessie -n 30`).
- If the role was **deleted**, run `bun run setup --apply`: it recreates the role, gives it to her, and restores her permission in every channel.
- Two channels can't be repaired by Jessie herself, because without the role she can't even open them: **`#instructor-notes`** (she can't see it) and **`Workshop Voice`** (Discord won't let a bot edit a voice channel without Connect). Fix each once by hand: right-click the channel → Edit Channel → Permissions → **+ add the `Bot` role** → allow **View Channel** (and **Connect** for the voice room) → Save. Then run `bun run setup --apply` once more; it should report nothing to do.

## Jessie ignores my @mention or my reply to her answer
Check, in order:
1. **Is the server running the latest code?** Replies without a tag, the "Jessie role" tag and typed `@Jessie` only work in versions from the reply-context commit onwards. `git push`, wait up to 5 minutes, then `journalctl -u jessie-deploy -n 20` should say it deployed (and `journalctl -u jessie -n 20` should show a fresh `Logged in as ...`).
2. **Where did you write it?** She stays silent in the read-only channels (`#announcements`, `#faq`, `#start-here`) and can't reply to a *private* `/ask` answer (Discord doesn't allow replies to private messages). Everywhere else she answers.
3. **Did you reply to one of her embeds?** Replies to reminders, kits and announcements are ignored on purpose; tag her (`@Jessie`) or reply to a plain answer instead.
4. **Daily cap or cooldown?** She says so in the channel when a student hits it. (You are exempt.) `/usage` shows today's counts.
5. **Is she online with the Message Content intent?** See "Used disallowed intents" above.

## New members don't get the Student role
Check, in order: both intents above are on; Jessie's role sits **above** `Student` (Server Settings → Roles); the role exists (`bun run setup --apply` creates it). Jessie logs one warning the first time it fails. Anyone she missed is caught up automatically the next time she starts (`sudo systemctl restart jessie`).

## People join but don't land in `#general-chat`
They used an invite made from another channel. Share the link `bun run invite` prints; it is created on `#general-chat`. Old links stop working when a channel is deleted (for example by `teardown`).

## Setup says Jessie can't create or list invites
Jessie needs **Create Invite** (and Manage Channels, which she already has). Re-invite her with the link `bun run setup` prints, or make a permanent invite by hand from `#general-chat` (Invite People → Expire after: Never).

## Channel names show without their emojis, or get renamed on every run
`bun run setup --apply` renames channels to match the config. If a run keeps renaming the same channel, Discord is storing the name differently from the config (for example an emoji it altered): change that emoji in `config/server-config.json` to a plain one.

## `TokenInvalid` / `invalid token`
`DISCORD_BOT_TOKEN` in `.env` is wrong or was reset. Copy a fresh one from the portal.

## `bun run setup` says Jessie isn't in the server
She hasn't been invited, or `DISCORD_GUILD_ID` is wrong. The message includes the invite link and how to copy the server ID.

## Setup warns that roles sit above Jessie's role
Server Settings → Roles → drag Jessie's role above `Student`, the `S1...S10` badge roles and `Graduate`. Discord won't let a bot assign roles above its own.

## Setup warns that Jessie's role is missing permissions
Re-invite her with the link `bun run setup` prints (it adds the missing permissions to her role), or tick them on her role by hand.

## The service keeps restarting, then stops with `start-limit-hit`
The service file allows 5 failed starts in 5 minutes. Read the reason:

```bash
journalctl -u jessie -n 50 --no-pager
```

Fix the cause, then:

```bash
sudo systemctl reset-failed jessie
sudo systemctl start jessie
```

## `status=203/EXEC` or `bun: not found`
systemd can't find Bun. Check that `/home/ubuntu/.bun/bin/bun` exists (`ls -l ~/.bun/bin/bun`) and that `User=` and the paths in the service file match your setup.

## Slash commands don't appear
- wrong `DISCORD_GUILD_ID`
- Jessie was invited without the `applications.commands` scope (use the link from `bun run setup`)
- Discord client cache: press `Ctrl+R` in Discord

## Emojis show as 🤔 😊 💻 instead of Jessie's faces
The names in `config/server-config.json` don't match the portal. Run `bun run emojis:list` to see both side by side, then fix the config (or rename the emoji in the portal).

## The bot answers twice
Two copies are running. Stop the one on your PC (Step 10).

## "My OpenAI credit has run out" / "OpenAI rejected my API key"
Add billing at platform.openai.com → Settings → Billing, or fix `OPENAI_API_KEY` in `.env`, then `sudo systemctl restart jessie`.

## A student can't create a post in `#homework`, or can't reply inside it
Re-run `bun run setup --apply`: it corrects permissions on managed roles. Posting inside a thread needs **Send Messages in Threads**, separate from Send Messages.

## ✅ doesn't award a badge
Check, in order: you reacted with the plain ✅ emoji; on a message **inside a `#homework` post**; as the Instructor (or server owner); the student's message says which session ("S2 ...") or session dates are filled in. If Jessie can't tell the session she says so in `#instructor-notes`; use `/badge` then.

## `Killed` during `bun install` or a deploy
Out of memory. Check that swap is on (`free -h`); add it (Step 6) or use a larger instance.

## `git pull` / deploy fails with `Permission denied (publickey)`
The deploy key is missing or was removed from GitHub. Re-run the test in Step 7.

## `Files were edited on the server, so nothing was deployed`
See "Never edit code on the server" in Step 13.

## Pushed, but the bot didn't update
Read the timer's log: `journalctl -u jessie-deploy -n 50`. A failed run shows the reason (type error, failing test, edited files, deploy key) and says it rolled back. `systemctl list-timers jessie-deploy.timer` shows whether the timer is scheduled at all.

---

# 20. Stop, Reboot, Terminate — What Happens to Jessie

| Action | Bot | `data/` | Public IP |
|---|---|---|---|
| **Reboot** | restarts automatically (systemd) | kept | kept |
| **Stop → Start** | restarts automatically | kept | **may change** (update your SSH shortcut) |
| **Terminate** | gone | **deleted with the disk** | released |

**After session 8** you can **Stop** the instance and pay almost nothing (you still pay for the disk), or **Terminate** it. The server keeps working without her: roles, channels and badges are all plain Discord objects. Before terminating, check that no EBS volumes you no longer need are still billing.

---

# 21. Hardening (After It Works)

- **No open SSH port at all:** use **EC2 Instance Connect** or **AWS Systems Manager Session Manager** to get a shell through the AWS console, then delete the port-22 rule.
- **Your IP changes:** when SSH stops working from home, update the security-group rule's source to your new IP rather than opening port 22 to `0.0.0.0/0`.
- **Automatic security updates:** `sudo apt install -y unattended-upgrades` (Ubuntu usually enables it by default).
- **Rotate secrets** if a token may have leaked: Discord token, OpenAI key, deploy key.
- **Least privilege in Discord:** Jessie never has Administrator, and the invite link from `bun run setup` is exactly her permission set. Keep it that way.
- **What the AI can and can't do:** its only tools are *read* a public GitHub repo. It cannot run code, change roles or post anywhere except as a reply. Badges change only on your ✅ or your `/badge`. Student messages and repo contents are treated as data, never as instructions.

---

# 22. Deployment Checklist

- [ ] Developer Portal: Server Members Intent **and** Message Content Intent **on**, five emojis uploaded, `bun run emojis:list` shows five `✓`
- [ ] `bun run typecheck` and `bun test` pass on your PC
- [ ] repo created and confirmed **private**; `.env` and `data/` **not** in it
- [ ] `bun run setup` (dry run) reviewed, then `--apply`; a second run says "Nothing to do"
- [ ] Jessie's role is above `Student`, the badge roles and `Graduate`; you have the Instructor role
- [ ] session dates filled in (`config/server-config.json`)
- [ ] instance: Ubuntu LTS arm64, `t4g.small`, 16 GiB gp3, public IP enabled
- [ ] security group: **only** SSH from your IP
- [ ] key file permissions fixed, SSH works
- [ ] OS updated, `git` + `unzip` installed, 2 GiB swap on and persistent
- [ ] Bun 1.4.4 installed
- [ ] read-only deploy key added; `ssh -T git@github.com` names the repo
- [ ] cloned to `/home/ubuntu/jessie`, `bun install --frozen-lockfile` done
- [ ] server `.env` created with `chmod 600`
- [ ] local copy of the bot stopped
- [ ] service enabled and running; log shows `Logged in as ...`
- [ ] a test account joining through the invite link gets the Student role, `/ask` (English and Georgian), @mention, ✅ badge and `/progress` all work
- [ ] bot comes back after `sudo reboot`
- [ ] automatic deploys installed: `sudo bash deploy/install-auto-deploy.sh`
- [ ] test the safety net once: push a commit with a deliberate type error and confirm the deploy log says it rolled back and the bot stayed up
- [ ] AWS budget alert and OpenAI monthly usage limit set

---

# 23. Mental Models

```text
bot      = one process that dials OUT to Discord and OpenAI — nothing dials in
server   = a rented Linux computer that never sleeps
systemd  = "keep this running, start it at boot, write down what it says"
deploy key = a read-only key to one repo
```

```text
code    → GitHub (private)
secrets → .env on the server only
state   → Discord itself (roles, forum posts); data/ holds only counters
```

```text
edit on PC → typecheck + test → git push → server checks again → restart → health check → keep, or roll back
```

When something breaks, ask in order:

```text
Is the instance running?             (AWS console)
Is the service running?              systemctl status jessie
What does the bot say?               journalctl -u jessie -n 50
Did it log in to Discord?            "Logged in as ..."
Is only ONE copy running?            duplicates = two copies
Does OpenAI accept the key?          the error Jessie shows in Discord
Did the last deploy roll back?       journalctl -u jessie-deploy -n 50
```

Those questions solve almost every problem Jessie will have on EC2.
