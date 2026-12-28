[한국어](terminal.md)

# Terminal (Herdr, Ghostty, Kaku)

```sh
# If no server is running, start one in a separate terminal
docent --no-open

# In a Herdr split, Ghostty, or Kaku, run the same client
docent-tui
# Connect to another Docent server
docent-tui --url https://my-computer.my-private-net.ts.net
```

A binary built from the repository runs as `target/release/docent tui --url http://127.0.0.1:4747`. Quitting the client leaves the server running. Control characters in the original text are removed before rendering, and links are shown as plain text, not terminal hyperlinks.

The layout follows Pi. The top is the product name and shortcuts, the middle is the chat, below it is the input box between full-width rules, and the bottom is a two-line status bar. While an explanation runs, a spinner and the stage appear just above the input box. Questions are blue-background messages, Docent explanations are Markdown on the terminal's default background, and the AI's original text is a gray block. Colors follow the role values of the OMP `titanium-prompt-focus` theme (accent `#00b4ff`, question `#243B53`, inline code `#00ff88`, original block `#2a3038`). Supported terminals use RGB color, and 256-color and basic ANSI color work too. `NO_COLOR=1 docent-tui` shows no color. The characters `q`, `i`, and `!` are typed into the question as they are, not treated as commands (ADR 0038).

Like OMP, each status item has its own icon and color. The first line shows progress (while explaining), 📁 working folder, 🆔 session, 📄 current chat, and scroll position. The second line shows ⬢ model and reasoning level (`◔ low`, `◑ med`), 🎯 explanation depth, 💬 Q&A count (current chat / whole session), ⏱ learning time, 💾 saved chats, 📌 favorites, and 👤 profile. Learning time is the sum of explanation time for Q&A you asked directly in this session, and it leaves out pre-explanations. On a narrow screen, less important items drop first. The rules for items, icons, colors, and order are in [`docs/terminal-status-line.md`](terminal-status-line.md). In a terminal where icons break, `DOCENT_SYMBOLS=ascii docent-tui` uses ASCII icons (ADR 0040).

After you pick a session, that session's **chat picker** opens. The list has the same order as the web Work cards (whole-session chat, new cards on top, then saved chats without a card). Each card carries its `[Question]`, `[Work result]`, `[Plan]` type, title, summary (from the answer as on the web, otherwise the start of what the AI said or its options), `NEW`, an explaining or pre-explaining mark, Q&A count, a favorite ★, and the time. At first the explaining chat or the newest card is selected, and the content of the selected item (the card's AI output and recent Q&A) is previewed below the list. Enter opens it and shows the card's AI output and Q&A like the web, and Esc returns to the chat picker. Typing a symbol in the input box opens a command list right below for `/`, and an OMP-style picker with a search box on top for `@`, `#`, and `$` (ADR 0039, 0068).

The session list is a three-line card per session. The first line shows 📦 repository, 🔖 Herdr workspace name (for sessions open in Herdr), 🌿 branch, 🌳 worktree (when linked), ✓ for the current session, and the provider and relative time in dim text. The second line is the session title, and the third line is 🕘 one line of recent work (the first sentence of the agent's last answer, or the last request if none). The branch is the folder's current branch, not the one at session time (ADR 0045).

Sessions open in Herdr gather at the top of the list in the order of the Herdr sidebar workspaces, and by pane number within a workspace. The rest follow in recent-activity order. Web and terminal cards show the workspace name attached in Herdr, and renaming it in Herdr changes it at the next list refresh. You can also find sessions by that name in search and in the `@` list. If Herdr is missing or does not respond, the list stays in recent-activity order (ADR 0060). A Codex pane is caught after its first question is sent. If your Codex config has `shell_environment_policy.inherit = "core"`, the Herdr hook does not receive the `HERDR_*` variables and the pane is not caught. Use `inherit = "all"` with `include_only` (core variables, `"HERDR_*"`, and the variable names you set) and restart Codex (ADR 0064).

| Input | What opens |
|---|---|
| `/` | Command list (below the input box): session, thread, answers, details, evidence, review, favorite, settings, refresh, update, restart, mouse, exit. While an explanation runs, steer and stop are added, and queue appears when a question is waiting. Each command works by its Korean or English name (`/종료`, `/exit`). If you close it with Esc, the `/` stays in your question |
| `@` | Session picker. Keep typing, such as `payments` or `chart-v3`, to filter by title, repository, worktree, branch, folder, recent work, provider, or Herdr workspace name. The current folder's session is selected first, and the selected session's folder and first request are previewed below |
| `#` | Chat picker, same as the chat picker above |
| `$` | Settings picker: default explanation depth (EASY, NORMAL, HARD), auto explain on or off, explanation model, model scope, language, and switching profiles. The picker stays open after you choose depth, pre-explanation, or model, so you can keep changing them |

Pickers use the space down to the input box and filter by what you type in the search box at the top. The up and down arrows move one item at a time (wrapping at the ends), PgUp and PgDn move one screen, and Enter or Tab chooses. The item in use has a check mark, and the bottom right shows `selected/total`. The first Esc clears the search, and if it is already empty it closes the picker. The picker and the input box never touch each other's draft. Typing `@`, `#`, or `$` as the first character of the input box opens a picker instead of typing the character, so start a question that begins with one of those symbols with a space.

Input for languages with composition (such as Korean): a real terminal cursor sits at the input position (the input box and the picker's search box) and is visible, so the composing character and the candidate window attach there. This works like OMP's `showHardwareCursor`. The input position also draws an inverted cell. If the cursor bothers you, `DOCENT_HARDWARE_CURSOR=0 docent-tui` hides it and keeps only the input position (ADR 0068).
Terminal answers show the conclusion and key explanation first like the web app, with details folded. `/details` expands them, and `/evidence` searches the original the answer quoted and tells the current original from the saved excerpt. `/review` is the same glossary as the web app's "Vibe coding dictionary"; searching a term shows its meaning and related Q&A.

The same features also have shortcuts.

| Key | Action |
|---|---|
| Ctrl+P | Choose a session |
| Ctrl+T | Choose a chat: whole-session chat, event cards, previously saved chats |
| Ctrl+O | Choose a saved answer in the current chat. Shows the original question and answer without calling a model |
| Ctrl+G | Choose a profile |
| Esc | While reading a chat or writing a question, opens the chat picker (the current chat is selected). In a picker, clears the search and closes |
| Ctrl+F | Add or remove the current chat (the chosen chat in a picker) from favorites, the same favorites as the web |
| Enter, Ctrl+J | Send the question; line break while typing. Multi-line paste works. Enter during an explanation queues the question and sends queued ones in order after the current explanation ends. `/queue` puts the last queued question back in the input box to edit or delete |
| Ctrl+S | Switch to steering input for the running explanation. Press again to return to question input |
| Ctrl+C | Stop the running explanation. With no explanation running, keeps the draft |
| Ctrl+R | Refresh. Reconnects a dropped explanation to the same request |
| PgUp, PgDn | Scroll long originals and answers |
| Ctrl+D | Quit the terminal client. The server stays |

Creating profiles and per-field explanation depth are done in the web app settings of the same server. Quitting the terminal does not cancel requests already sent, and reconnecting rejoins a running explanation and goes to its chat. If you go to another session or profile, that explanation continues on the server and rejoins when you return. Pre-explanations never block question input. The draft and cursor position are kept per chat and profile, and closing a picker does not lose the draft. Drafts live only in memory while the client runs, so quitting the client loses them. A stopped question or an unsent queued question returns if that chat's input box is empty, and if you were already writing the next question, your new draft stays. `Ctrl+R` rejoins only dropped requests and never creates a duplicate stream or model call for an already connected explanation.

Mouse: mouse reporting is turned on at start, following OMP fullscreen mode and Herdr. The **wheel** scrolls the chat 3 lines per notch (the Herdr default) and follows new text again at the bottom; in pickers and the `/` command list it moves one item per notch (stopping at the ends). A **left click** in a picker selects the item and opens it if you release without dragging (like OMP lists), and in the input box moves the cursor in front of the clicked character. **Dragging** inverts the characters from the pressed cell to the dragged cell and copies on release. A **double click** selects a word (including paths and kebab-case) and copies it. Copying uses the terminal clipboard code (OSC 52, which also works over SSH) and this computer's macOS `pbcopy`, and after copying, `N chars copied` shows briefly at the right of the title line. Pressing a key clears the selection, and Ctrl+C only copies when something is selected. Right click is left to the terminal (the Herdr menu). With mouse reporting on, the terminal's and Herdr's own drag selection is off in this pane, so turn mouse reporting off and on with `/mouse` if you need that. To start with it off, use `DOCENT_MOUSE=0 docent-tui` (ADR 0070).

In a Herdr pane, the Docent appears in Herdr's agents panel as `docent`. It shows as working while a directly asked explanation runs, blocked when the connection drops, and idle when done, and it disappears from the list when you quit. Pre-explanations made by the server are not shown. Outside Herdr nothing is reported (ADR 0043).

Typing `docent herdr` in a terminal opens the Docent terminal right in that pane. Herdr is not required, the most recent session of the current working folder is opened, and a stopped server is started in the background. When you close the Docent you return to your shell. To open it in a separate pane on the right of the Herdr window, use `docent herdr --split`. If a Docent pane already exists in the same workspace, it moves there instead of creating a new one. If you use omp, `docent install-omp` installs the subagent definition and the `/docent` command, so typing `/docent` in omp's input box opens the current omp session in the right pane (the same as `--split`). `/docent` works only inside a Herdr pane; outside Herdr (including Windows), use `docent-tui` in another terminal window. Open a specific session with `docent-tui --session <session id>` (ADR 0044, 0059).
