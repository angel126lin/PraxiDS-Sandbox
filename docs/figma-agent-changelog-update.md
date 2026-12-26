# Figma agent prompt: changelog update for New Chat, Sidebar and docked chats

Paste everything below the line into the Figma agent, with the Praxi DS (Prod) file open.

---

Update the latest changelog entry, "Praxi frontend changelog · December 25, 2026" (spec block 2086:31333, Changelog page), for three changes: how New Chat works, the Sidebar headings, and docked as the default place for chats.

**Ground rules**

- Edit that entry only, with small in-place edits. Don't replace the whole document, add a new entry, or touch the separate December 24 block (2040:29965).
- Don't change any component, variable or page. Figma is the source of truth: if the Sidebar set (2038:32105) differs from what's below, describe what Figma shows and tell me.
- Each quoted "Find" text appears once in the entry. If one doesn't match, it was edited since: make the same change to the current wording and tell me.
- Leave out anything about the Sandbox page or the prototype's own tools.

**What changed**

1. **New Chat works like opening a prompt.** Pressing it opens an empty chat and puts the New Chat button in its active state. No chat exists yet: no tab, nothing in Chat history, nothing counted toward the 10. The chat and its tab are created when the first message is sent.
2. **Sidebar headings.** The first group no longer has a heading ("Your Projects" is gone). The second group's heading is now "Your Work" (was "Workspaces").
3. **Chats open docked by default.** Docked is the floating window above the Advisor bar, as in the header's View=Docked. The sidebar is opt-in: a chat only opens there after the user pins one.

## Edits, top to bottom

**1. Components table, Advisor bar row**

- Find: `Legacy 32px samples remain in the file.`
- Replace with: `New Chat uses state/active while an unsent chat is open. Legacy 32px samples remain in the file.`

**2. Components table, new row after ChatWindow**

- First column: `Sidebar`, linked to node 2038:32105
- Second column: `The first group has no heading (was Your Projects). The second group's heading is Your Work (was Workspaces). Destinations and routes are unchanged. Collapsed still separates the two groups with a line.`

**3. Behavior, Advisor bar**

- Find: `New and reopened chats go on the left.`
- Replace with: `A new chat gets its tab when its first message is sent, not before. New and reopened chats go on the left.`

- Find: `Opening any chat outside it, New Chat included, collapses it.`
- Replace with: `Opening any chat outside it collapses it. New Chat leaves it as it is until the first message is sent.`

**4. Behavior, Where a chat opens**

- Find: `- Window (default): 400px wide` (the start of the bullet)
- Replace with: `- Docked (default): a window 400px wide`

- Find: `- Sidebar: 420px, beside the page.` (the start of the bullet)
- Replace with: `- Sidebar (opt-in): 420px, beside the page. Only used after the user chooses Pin to sidebar.`

- Find: `The last choice is remembered, and every chat opens there.`
- Replace with: `Until the user pins a chat, every chat opens docked, new or existing. After that the last choice is remembered, and Open in window switches back to docked.`

- Find: `It can't be dragged on its own; it follows its tab.`
- Replace with: `It can't be dragged on its own; it follows its tab. An unsent chat has no tab, so it aligns with the New Chat button.`

**5. Behavior, Putting a chat away: new table row after "Esc, or clicking the open chat's tab"**

- First column: `Esc, X, or New Chat again, on an unsent chat`
- Second column: `Closes it. What was typed, attached and picked is kept for the next New Chat.`

**6. Behavior: new section right before "Projects"**

> ### New Chat
>
> - New Chat works like opening a prompt. It opens ChatWindow in Zero, and the New Chat button stays in its active state while that chat is open.
> - Nothing is created yet. The unsent chat has no tab, isn't in Chat history and doesn't count toward the 10.
> - Sending the first message creates the chat. It gets its name, its tab and its place in Chat history, and New Chat returns to its default state.
> - There is one unsent chat at a time. Closing it keeps what was typed, attached and picked, and the next New Chat brings it back. If it was empty, New Chat starts fresh.
> - In More, only Fullscreen View is available until the chat is sent.

**7. Behavior, Projects**

- Find: `Creating a new chat opens ChatWindow in Zero. If New Chat is triggered within a project, attach that project to the draft automatically and show it as already picked in the composer. Outside a project, start with no project attached. The first message still makes the project assignment permanent.`
- Replace with: `If New Chat is pressed within a project, that project is already picked in the composer. Within means its ProjectTab is expanded, the open chat belongs to it, or the user is on the project's page. Outside a project, New Chat starts with none. The first message makes the project permanent.`

- Find: `the header says “New Chat”, and the tab stays loose on the bar.`
- Replace with: `and the header says “New Chat”. There is no tab yet.`

- Find: `the tab moves into its ProjectTab, and the project row under the composer goes away.`
- Replace with: `its new tab appears first in the ProjectTab, and the project row under the composer goes away.`

- Find: `A chat takes its name from its first message, unless the user renamed it.`
- Replace with: `A chat takes its name from its first message. It can be renamed after that.`

**8. Motion: new table row before "ProjectTab expands or collapses"**

- First column: `First message sent in the window`
- Second column: `The window slides from New Chat to its new tab, 150ms`

**9. Motion, paragraph under the table**

- Find: `Reopening a closing menu, or pressing New Chat again mid-slide, continues from what's on screen.`
- Replace with: `Reopening a closing menu continues from what's on screen.`
- In the same paragraph, add to the end: `The window moves to its new tab without sliding.`

**10. Keyboard and screen readers**

- Find: `| Esc | Open chat | Minimizes. Focus moves to its tab |`
- Change the last cell to: `Minimizes. Focus moves to its tab, or to New Chat if it hasn't been sent`

- Find: `Exit full screen, Hide chat, Chat history.`
- Replace with: `Exit full screen, Hide chat (Close on an unsent chat), Chat history.`

- Find: `ChatTabs report pressed, ProjectTabs report expanded.`
- Replace with: `ChatTabs and New Chat report pressed, ProjectTabs report expanded.`

**11. System notes: new bullet before "Bar contents"**

- `**Unsent chats:** Don't create a chat record when New Chat is pressed. Create it, with its project, when the first message is sent. Keep the unsent text, attachments and project separate from the chat list.` (bold only the label, like the bullets around it)

- Find: `- **Window or sidebar:** The prototype remembers this per device.`
- Replace with: `- **Docked or sidebar:** Default to docked when no choice is saved. Don't start anyone in the sidebar. The prototype saves the choice per device.` (bold only the label)

**12. Open questions: new first bullet**

- `When ChatWindow's New conversation state, with the Workflows card, appears. New chats open in Zero.`

**13. Acceptance checks**

- Find: `The header and tab don't change until the first message is sent. Afterwards the project can't be changed.`
- Replace with: `The header doesn't change and no tab appears until the first message is sent. Afterwards the project can't be changed.`

- Find: `Press New Chat twice quickly. Nothing jumps.`
- Replace with: `Reopen a menu while it's closing. Nothing jumps.`

- Find: `Open a chat in the window, pin it, reload, and open another.`
- Replace with: `With no saved choice, open a new chat and an existing one. Both open docked. Pin one, reload, and open another.`

- Add a check before "Pick a project on a new chat": `Press New Chat. The button is active, no tab appears, and Chat history doesn't list the chat. Type something, close it, and press New Chat again: the text is back. Send it: the tab appears on the left, and New Chat returns to default.`
- Add a check after "Verify ChatWindow Zero": `Compare the Sidebar in Default, Hover and Collapsed. No heading above Home, and Your Work above the second group.`

**14. December 24 · Consolidated changes, Sidebar and navigation (inside this same entry)**

- Find: `The specimen shows **Your Projects** with Home, Library, Inbox, Repository, and Reporting; **Workspaces** shows a sample workspace name.`
- Replace with: `The specimen shows Home, Library, Inbox, Repository, and Reporting with no heading, then **Your Work** with a sample workspace name.`

- Find: `and group labels are hidden, destinations become icon-only`
- Replace with: `and the group label are hidden, destinations become icon-only`

## When you're done

- Read the entry back. Outside the sentences that say what changed, nothing should still mention "Your Projects" or "Workspaces" as a Sidebar heading, a tab for an unsent chat, a loose "New Chat" tab, or the sidebar as the default place for a chat. The "Workspaces (14)" list of screens is a page section name: leave it.
- Check that every link still opens the right node.
- Report each edit you made, anything that didn't match, and anything you skipped.
