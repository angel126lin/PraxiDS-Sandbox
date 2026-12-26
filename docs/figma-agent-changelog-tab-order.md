# Figma agent prompt: new tabs on the right, window stays put, X minimizes, finished replies show their tab and pulse

**Already applied in Figma on December 26, 2026. Don't run it again.** Kept for reference.

---

Update the latest changelog entry, "Praxi frontend changelog · December 25, 2026" (spec block 2086:31333, Changelog page), for five changes to the Advisor bar and the open chat.

**What changed**

1. **New tabs go on the right**, next to New Chat, instead of on the left. When the bar is full, the chat on the far left is hidden.
2. **Sending the first message doesn't move the chat window.** It used to slide from New Chat to its new tab. Now it stays where it is, so nothing shifts while the user reads.
3. **The X in the chat header minimizes the chat.** It used to hide the chat from the bar. Now only the X on a tab does that.
4. **A finished reply brings its tab back.** If a chat was hidden while the Advisor was still replying, its tab returns when the turn completes, with the new-reply dot. The chat doesn't open.
5. **A tab pulses when its reply finishes.** If the chat isn't open, its tab gets the new-reply dot and softly pulses up to the active color (10%) until the user opens the chat.

**Ground rules**

- Edit that entry only, in place. Don't add a new entry or touch the separate December 24 block (2040:29965).
- Each "Find" text appears once. If one doesn't match, it was edited since: make the same change to the current wording and tell me.
- Outside the changelog, make only these changes: the new variables in step 1 and the description in step 11. Don't change any layers or other variables.
- Leave out anything about the Sandbox page or the prototype's own tools.

## Edits, top to bottom

**1. New variables**

- Motion collection: add `duration/pulse` = 1200, set up like `duration/panel`, and `ease/in-out` = cubic-bezier(0.37, 0, 0.63, 1), set up like `ease/out`.
- In the changelog's Motion token table, add a row after `duration/panel`: `| duration/pulse | 1200ms | One soft pulse, in and out, of a tab with a new reply |`
- In the same table, add a row after `ease/out`: `| ease/in-out | cubic-bezier(0.37, 0, 0.63, 1) | Motion that repeats |`

**2. Behavior, Advisor bar**

- Find: `New and reopened chats go on the left. A new project chat goes first inside its ProjectTab.`
- Replace with: `New and reopened chats go on the right, next to New Chat. A new project chat goes last inside its ProjectTab. A chat already on the bar opens where it is.`

- Find: `Adding an 11th sent chat to the bar hides the last one on the right, never the one just added.`
- Replace with: `Adding an 11th sent chat to the bar hides the first one on the left, never the one just added.`

- Find: `The X on a tab, the X in a sent chat’s header and the 10-chat limit all do the same thing: the chat leaves the bar and stays in Chat history.`
- Replace with: `The X on a tab and the 10-chat limit do the same thing: the chat leaves the bar and stays in Chat history. The X in the chat header only minimizes.`

- Find: `The dot appears when a chat finishes a turn while it isn't open.`
- Replace with: `The dot appears when a chat finishes a turn while it isn't open. If the chat was hidden, its tab comes back on the right, or last in its ProjectTab, with the dot. It doesn't open, a collapsed ProjectTab stays collapsed, and the open chat's window doesn't move. If the bar is full, the first chat on the left is hidden to make room, never the open one.`

**3. Behavior, Where a chat opens**

- Find: `An unsent chat has no tab, so it aligns with the New Chat button.`
- Replace with: `An unsent chat has no tab, so it aligns with the New Chat button. Sending the first message doesn't move the window. It lines up with its tab when that tab is dragged, or the next time the chat opens.`

**4. Behavior, Putting a chat away (table)**

- Find: `| Esc, or clicking the open chat's tab | Minimizes. The tab stays. |`
- Replace with: `| Esc, X in the header, or clicking the open chat's tab | Minimizes. The tab stays. X also minimizes from the sidebar and fullscreen. |`

- Find: `| X in the header or on the tab | Hides the chat from the bar. It stays in Chat history. |`
- Replace with: `| X on the tab | Hides the chat from the bar. It stays in Chat history. |`

- Leave the row for an unsent chat as it is.

**5. Behavior, Projects**

- Find: `its new tab appears first in the ProjectTab`
- Replace with: `its new tab appears last in the ProjectTab`

**6. Motion table**

- Find the row: `| First message sent in the window | The window slides from New Chat to its new tab, 150ms |`
- Replace with: `| A tab is added | It grows into place on the right in 150ms, and the others move over. The chat window doesn't move |`

- Add a row after it: `| A chat finishes a turn while it isn't open | Its tab gets the dot and pulses up to state/active until the chat is opened, 1200ms in and out with ease/in-out. In a collapsed ProjectTab, the ProjectTab pulses. Hovering shows state/hover instead. Tabs pulsing together stay in step |`

**7. Motion, paragraph under the table**

- Find: ` The window moves to its new tab without sliding.`
- Replace with: ` Tabs with a finished reply show the dot without pulsing.`

**8. System notes**

- Find: `Mark a chat unread when a turn finishes and that chat isn't the open one.`
- Replace with: `Mark a chat unread when a turn finishes and that chat isn't the open one. If it's hidden, put its tab back on the bar without opening it.`

**9. Keyboard and screen readers**

- Find: `Hide chat (Close on an unsent chat)`
- Replace with: `Minimize (the X in the chat header)`

**10. Acceptance checks**

- Add a check after "Open 11 chats": `Send a message, hide the chat with the X on its tab before the reply arrives, and open another chat. When the reply finishes, the tab comes back with the dot and keeps pulsing softly, and the open chat stays open and doesn't move. Open the chat: the dot and the pulse stop. With reduced motion on, only the dot shows.`

- Add a check before "Open 11 chats": `Open a chat and press the X in its header, in the window, the sidebar and fullscreen. The chat closes, its tab stays, and focus moves to the tab. Then press the X on the tab: the chat leaves the bar and is still in Chat history.`

- Find: `The last one on the right is hidden and is still in Chat history.`
- Replace with: `The first one on the left is hidden and is still in Chat history.`

- Find: `Send it: the tab appears on the left, and New Chat returns to default.`
- Replace with: `Send it: the tab appears on the right, next to New Chat, the window doesn't move, and New Chat returns to default.`

**11. Advisor bar component description (2078:33377)**

- Find: `Opening an 11th hides the last one on the right. Newest on the left.`
- Replace with: `Adding an 11th hides the first one on the left. Newest on the right.`

## When you're done

- Read the entry back. Nothing should still say that new chats go on the left, that the chat on the right is hidden first, that the window slides to its tab, or that the X in the chat header hides the chat.
- Report each edit, anything that didn't match, and anything you skipped.
