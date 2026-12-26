# Chat bar and chat window

The 40px strip under the page. It holds the chats a user has open, a New Chat button and Chat history.

- **Try it:** Home (`/`) has one sample project and some general chats. The Components page (`/components`, "Chat bar") has two projects and buttons for adding chats to them.
- **Figma:** ChatTab is `2071:29868`, ProjectTab is `2071:30526`, the bar is `2078:33377` ("Advisor bar"), all on Figma's Components page. The page they sit in is `2071:30248`, on Sandbox. Figma is the source of truth; this file covers the prototype's behavior.
- **Code:** `src/ds/components/ChatBar.tsx` (components), `chatBarState.ts` (rules, no React), `useReorder.ts` (drag).

| Part | Name in code | What it is |
| --- | --- | --- |
| Chat bar | `ChatBar` | The strip: tabs, New Chat, Chat history button |
| ChatTab | `ChatTab` | One chat |
| ProjectTab | `ChatBarProjectTab` | Wrapper for the chats of one project. The code name is longer because the workspace already has a `ProjectTab`. |
| Chat history | `ChatHistory` | Every chat by age, including hidden ones, with search |
| Chat window header | `AdvisorPanelHeader` | Project and chat title, More, the position switch, X (Figma `34:1361`) |
| Composer group | `ComposerGroup` | The Composer, plus Add to Project (Figma `2078:32610`) |

## Rules

**What shows**

1. A chat with no project is a loose ChatTab. A chat owned by a project always sits in that project's ProjectTab, even if it is the only one.
2. A new chat gets its tab when its first message is sent. Until then only New Chat shows it, in its active state (see New Chat below).
3. New tabs go on the right, next to New Chat. A new project chat goes last inside its ProjectTab; if the project isn't on the bar, its ProjectTab is added on the right.
4. At most 10 chats are on the bar (`CHAT_BAR_LIMIT`). Chats inside ProjectTabs count, open or collapsed.
5. Adding an 11th hides the first chat (far left). The chat just opened is never the one hidden.
6. Hiding never deletes. The X on the tab and the 10-chat limit do the same thing: the chat leaves the bar and stays in Chat history.
7. A ProjectTab disappears when its last chat is hidden.
8. When a hidden chat finishes a turn, its tab comes back on the right with the indicator. It doesn't open, and the open chat's window doesn't move. The open chat is never the one hidden to make room.
9. Opening a chat from history puts it back on the right. If it is already on the bar, it opens where it is.

**Projects**

1. One ProjectTab is expanded at a time. Expanding one collapses the other, unless the other holds the open chat.
2. Clicking an expanded ProjectTab collapses it, but not while one of its chats is open. Minimize or hide that chat first. Until then the ProjectTab is `aria-disabled`; it can still be focused and moved.
3. Opening a project's chat expands its ProjectTab.
4. Opening any chat outside the expanded project collapses it, chats opened from history included. New Chat leaves it as it is until the message is sent.

**Width**

1. A tab hugs its title up to 150px, then truncates.
2. When the row is full, tabs share the width equally and truncate further. Tabs don't go below 40px.
3. Tabs are right-aligned, next to New Chat.

**Order**

1. Drag to reorder. Loose chats and ProjectTabs move along the bar.
2. A project's chats only move within their ProjectTab. They can't be dragged out, and other chats can't be dragged in.

**New reply indicator**

1. It shows when a chat finishes a turn while its window isn't open. Opening the chat clears it.
2. A collapsed ProjectTab shows it instead of the folder icon when any chat inside has it. Expanded, the open folder is back and only the ChatTab shows it.

## Chat window

**Position**

1. Chats open docked by default, in a window 400px wide, above its tab, right edges aligned, kept inside the page.
2. The window can't be dragged. Dragging its tab moves both.
3. "Pin to sidebar" puts the chat on the right of the page, 420px wide. "Open in window" puts it back.
4. The sidebar is opt-in. After the user pins a chat, the last choice is remembered on this device (`localStorage`, `praxi.chatPosition`) and every chat opens there, new ones included.
5. Pinning needs 340px left for the page. When there isn't room, the button is disabled and chats open in the window. The saved choice doesn't change.
6. Fullscreen is temporary. It isn't remembered.

**Putting a chat away**

| Action | Result |
| --- | --- |
| Esc in the window or sidebar | Minimizes. The tab stays |
| X in the header, in any position | Minimizes. The tab stays |
| Clicking the open chat's tab | Minimizes. The tab stays |
| Esc in full screen | Leaves full screen. The chat stays open |
| X on the tab | Hides the chat from the bar. It stays in Chat history |
| Delete Chat | Asks first, then removes it everywhere |

Nothing in the open chat hides it; only the X on its tab does. Esc never hides a chat. An open menu or dialog takes Esc first, and Esc in a field elsewhere on the page doesn't touch the chat.

**Header**

- The chat title. In a project chat, "Project: name" with an open folder goes under it.
- More: Rename Chat, Fullscreen View, Question Log, Export as PDF, Conversation Knowledge, Delete Chat (red, with a confirmation).
- A chat takes its name from the first message. It can be renamed after that.

**New Chat**

New Chat works like opening a prompt. Nothing is created until the first message is sent.

- It opens an empty chat (Figma: ChatWindow, Zero) and New Chat stays in its active state, `state/active`. In the window position, the chat sits above the button.
- It has no tab, isn't in Chat history and doesn't count toward the 10.
- Pressing New Chat again, Esc or X closes it. What was typed, attached and picked is kept, and comes back with the next New Chat. An empty one starts over.
- In More, only Fullscreen View is available.
- Sending creates the chat: it gets its name, its tab and its place in Chat history, and New Chat goes back to normal. The window stays where it is, so nothing shifts under the user. It lines up with its tab when that tab is dragged, or the next time the chat opens.

**Project**

- New Chat inside a project starts with that project picked. "Inside" means the open chat is in it, or its ProjectTab is expanded. The open chat's project wins. See `newChatProject` in `chatBarState.ts`. Anywhere else, New Chat starts with no project.
- Add to Project shows under the composer only until the first message is sent.
- Picking a project only marks the choice. It shows under the composer, where it can still be changed or cleared. The header keeps saying "New Chat".
- Sending the first message creates the chat in that project: the header shows the project, its tab appears in the ProjectTab, and only the composer is left at the bottom. So a ProjectTab never holds a "New Chat".
- From then on the project is permanent. A chat can't be removed from it or moved to another one.
- A chat whose first message was sent without a project stays a general chat.

**Effort**

Quick, Standard and Detailed, each with a description. The menu opens above the button.

**Motion**

| When | What happens |
| --- | --- |
| New chat while one is open in the sidebar or full screen | The new chat slides up over the old one (420ms) while the old one shrinks and fades. Then a blue ring on the composer fades out, showing where to type |
| Switching to an existing chat there | 120ms fade |
| Dragging a tab | Its neighbors slide aside in 150ms, and it slides into place when dropped. Alt + arrow moves are instant |
| A ProjectTab expands or collapses | 150ms ease-out. The tabs next to it, and the open chat's window, move along |
| A tab is added | It grows into place on the right in 150ms, and the others move over |
| A background chat finishes a turn | Its tab gets the indicator and softly pulses up to `state/active` (10%) until the chat is opened: 1.2s in and out, ease-in-out. In a collapsed ProjectTab, the ProjectTab pulses. Hovering shows the normal hover fill. Tabs pulsing together stay in step |
| A chat opens in the window | Rises 12px above its tab, 160ms |

The slide is only for new chats, so it always means "this one is new". With reduced motion on, the chats and menus only fade, a ProjectTab changes size at once, and finished tabs show the indicator without pulsing.

Menus and Chat history open in 160ms and close in 120ms, growing from 97% at their button. They let clicks through as soon as they start closing.

Durations and the shared ease-out curve are in `src/ds/foundations/motion.ts`. Use those instead of typing new values.

## States

### ChatTab

28px high, radius `sm`, padding 10 left and 12 right, gap 6. Label is Small/Label strong in `text/label`.

| State | Look |
| --- | --- |
| Default | No fill |
| Hover | `state/hover` (5%). Label fades out under a 16px X in `text/muted`, 6px from the right |
| Active | `state/active` (10%). This chat's window is open. Hovering still shows the X |
| Show Indicator | 8px `ai/default` dot before the label. Works with any state |

### ProjectTab

1px `accent/border`.

| State | Look |
| --- | --- |
| Default (collapsed) | 28px, radius `sm`, closed folder, project name up to 150px in total |
| Hover | `state/hover`. Label fades out under a 16px count badge (`state/active` fill, 10px number) |
| Show Indicator (collapsed only) | 8px `ai/default` dot in place of the folder, spaced as in ChatTab: 10 from the left, 6 before the name |
| Active (expanded) | 34px, radius `md`, open folder, name up to 80px, then its ChatTabs 6px apart. No fill |

### Chat history

384px card, `bg/raised`, radius `lg`, Elevation/2 Menu. It opens above the history button, aligned to its right edge.

- Groups: Today, Yesterday, Earlier this week, Last week, 2 weeks ago, 3 weeks ago, Older. Empty groups don't show.
- The header is a search field, focused on open, with "Chat history" as its placeholder. Typing replaces the groups with one list of matches, newest first. If nothing contains the text, letters only have to appear in order, so "dscnt rte" finds "Discount rate". With no match it reads "No chats match your search."
- The first row is highlighted, ready for Enter.
- Rows are 32px: indicator, title, place, age. Age reads `35min`, `3h`, `15d`, `4w`, `4mo`, `2y`.
- Place is "Current" for the open chat, "Chat bar" for the others on the bar, and blank for hidden chats.
- With no chats it reads "No chats yet."

## Keyboard and screen readers

| Key | On | Does |
| --- | --- | --- |
| Tab | Bar | Moves through tabs, their X, New Chat and history |
| Enter or Space | ChatTab / ProjectTab | Opens the chat / expands or collapses (not while one of its chats is open) |
| Delete or Backspace | ChatTab | Hides the chat. Focus moves to the next tab, or to New Chat |
| Alt + Left / Right | Any tab | Moves the tab. The new position is announced |
| Up / Down, Enter, Esc | Chat history | Moves the highlight, opens, closes. The cursor stays in the search field. Esc returns focus to the button |
| Esc | Chat window or sidebar | Minimizes the chat. Focus moves to its tab, or to New Chat if it hasn't been sent |

ChatTabs and New Chat use `aria-pressed`, ProjectTabs use `aria-expanded`. The indicator is read as "new reply" and the count as "3 chats". On touch there is no hover, so the open chat always shows its X.

## Using it in production

The bar holds no data. Keep one `ChatBarState` and pass chats and projects in.

```tsx
const [bar, setBar] = useState(emptyChatBar);

<ChatBar
  items={bar.items}
  currentId={bar.currentId}
  openProjectId={bar.openProjectId}
  chats={chats}          // every chat, hidden ones too: { id, title, updatedAt, unread }
  projects={projects}    // { id, name }
  onSelect={(id) => open(id)}
  onHistorySelect={(id) => open(id)}
  onNewChat={openUnsentChat}
  newChatOpen={unsentChatIsOpen}
  onDismiss={(id) => setBar((b) => hideChat(b, id))}
  onToggleProject={(id) => setBar((b) => toggleProject(b, id))}
  onReorder={(keys) => setBar((b) => reorderItems(b, keys))}
  onReorderProject={(id, ids) => setBar((b) => reorderProjectChats(b, id, ids))}
/>
```

- `open(id)` calls `openChat(bar, { id, projectId })` and clears that chat's `unread`. Passing `projectId` is all it takes to land in a ProjectTab.
- Set `unread` when a turn finishes and `bar.currentId` is a different chat, or none. If that chat is off the bar, also call `showChatTab(bar, { id, projectId })`.
- Only pass chats and projects the user is allowed to see. The bar does no permission checks.
- Decide where to save `ChatBarState`. The sandbox resets on reload.
- Keep the unsent chat outside `chats` and `ChatBarState`. When its first message is sent, create the chat with its project, then call `openChat(bar, { id, projectId })`. Enforce the permanent project on the server too.
- On a project's own page, start new chats with that project. The sandbox has no such page wired up, so it goes by the bar.
- If a chat is deleted, call `hideChat` too. The bar skips ids it can't find, but they still count toward the 10.

## Not decided yet

- **When the Workflows card shows.** Figma's New conversation state has it, but new chats open in Zero, so nothing in the sandbox leads to it.
- **Question Log and Conversation Knowledge.** The content isn't designed. The sandbox lists the questions asked, and the chat's project and attached files.
- **Header for a general chat.** Figma only shows project chats, so the sandbox shows just the title.
- **Creating a project from Add to Project.** The menu only lists existing ones.
- **Projects in Chat history.** Rows don't say which project a chat belongs to.
