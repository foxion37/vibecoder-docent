[한국어](telegram.md)

# Telegram bot

Ask the Docent in a private Telegram chat on your phone and receive new cards as notifications (ADR 0076). Turn it on at only one computer, the one running the server. The bot only explains and never edits code or files. The one exception is the Docent update the owner presses.

1. In Telegram, send `/newbot` to @BotFather to create a new bot just for the Docent. Do not share another bot's token. To keep it from being pulled into groups, choose this bot with `/setjoingroups` and set **Disable** (recommended).
2. Pass the token to the server as the environment variable `DOCENT_TELEGRAM_TOKEN` (in your shell profile or the service manager's environment). Never write it in a repository file or `config.json`. Without a token the bot does not start.
3. Restart the server. `docent doctor` shows the bot state (off, before pairing, on).
4. On the computer running the server, run `docent telegram pair`. If you started the server on a non-default port, add `--port N`, and run it from the same `DOCENT_HOME` as the server. Open the printed `https://t.me/<bot name>?start=<code>` link in Telegram on your phone and press **Start**. The code works for 10 minutes only, and the first person to match becomes the owner. The bot does not reply to anyone who is not the owner, or to groups and channels. Pairing again switches to a new account.

Commands (the Korean names work too):

| Command | Korean | What it does |
| --- | --- | --- |
| `/start` | | Help. Sent with a pairing code, it connects |
| `/session` | `/세션` | Choose the session to get notifications for. Go through device, runtime, project, and session inside one message. Automated sessions are left out, and "Show automated" turns them on at any step (when the current scope has automated ones). The bot follows only the session you choose and never moves to another one on its own. While following (or waiting for the chosen session), "Stop following" stops it (ADR 0085, 0099) |
| `/cards` | `/카드` | Pick a recent card again |
| `/style` | `/방식` | Choose an explanation style (default, easier, 10 seconds, context). The chosen style is used for all later explanations |
| `/stop` | `/중단` | Stop the running explanation |
| `/steer <sentence>` | `/바로잡기 <sentence>` | Correct the running explanation |
| `/status` | `/상태`, `/지금` | The followed session and its info line, profile, explanation style, running and queued counts, and the Docent versions of this computer and peers |
| `/settings` | `/설정`, `/컴퓨터` | Settings screen. Turn "Allow access through the Tailscale address" on or off, connect other computers (state, disconnect, Find on Tailscale, connect), choose a session, explanation style, language, and card settings (ADR 0084, 0099) |
| `/update` | `/업데이트` | Check for a new version. If there is one, a notice and an [Install and restart] button |
| `/help` | `/도움말` | Command list |

Plain text you send is a question about the followed session, and replying to a notification or answer the bot sent continues about that card or answer. No card notifications arrive before you choose a session. A new card notification arrives as one message per event. The first line is the session name in bold followed by a small session code tag (an omp prefix such as `GW` or `T19R2`), the second line is `Channel <device> <runtime> / Project <repo> (<work folder>) / Branch <branch>`, the third line is the kind (question, result, plan) and time, and below it a callout (quote box) holds an output summary of up to four lines. Icon glyphs that show as boxes on a phone are removed from the session name, and the device is the name of the computer running the server (such as `my-mini`) instead of "This computer". For a question, the question and up to three options; for a result or plan, the title and first sentence. If pre-explanation is on, the same message's summary slot is rewritten with the conclusion and first sentence as soon as it finishes, so long explanation messages do not pile up separately. The three buttons under a card are [Explain easily] (shows an existing pre-explanation as is without calling a model), [See with context], and [Change session] (ADR 0079, 0085, 0099, 0101).

**Card settings**: `/settings` > Card settings chooses the notification scope and the card header. The scope is All activity (default) or Questions only. With Questions only, only cards where the AI asks you something (with choices) arrive; result and plan cards do not. The header items are session name, session code, channel, project, and branch, and each tap turns one on or off (all on by default). The values live in `notify` and `show` in `~/.docent/telegram.json` (ADR 0099, 0101).

**Settings**: `/settings` handles the web app's connection settings with buttons. If a MacBook session does not show up, turn on "Open from other devices" on the MacBook, then on this computer choose `/settings` > Connect other computers > Find on Tailscale > connect the MacBook. The attached computer is saved in `peers` in `~/.docent/config.json`, and the disconnect button removes it (ADR 0084).

**Explanation style**: easier, 10 seconds, and context are not buttons you choose after an answer but a setting you fix beforehand with `/style`. Once set, text questions and replies are explained that way. Below an answer are follow-up buttons for when you do not understand (easier, summarize, with surrounding context), which explain again in the same chat based on the answer you just got. The explanations the server prepares ahead (the profile's pre-explanation) stay as the easy explanation (ADR 0078).

**Updates**: 60 seconds after the bot starts, and every 24 hours after that, it checks GitHub Releases and announces a new version once per version. `/update` checks right away, and if there is a new version it sends a notice and an [Install and restart] button. The button checks the latest version again when pressed, and installs and restarts only if it matches the announced version. When it is back, it announces the changed version, and if it restarted but the version stayed the same, it reports a failure. The version of a peer (for example the MacBook) shown in `/status` is for display only. Upgrade a peer with a lower version by running `docent update` on that computer (ADR 0077).

**What goes out to Telegram servers**: card notifications (session name, device name, runtime, project, branch, event kind and time, output summary, and up to three question options), the conclusion and first sentence of pre-explanations, your questions, and the Docent's answers. A bot chat is not end-to-end encrypted, so it can stay in Telegram. Transcripts may contain secrets, so use it knowing that ([SECURITY.md](../SECURITY.md)).
