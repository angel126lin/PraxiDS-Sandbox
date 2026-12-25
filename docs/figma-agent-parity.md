# Figma agent prompt: chat and motion parity

Replaces figma-agent-chat-bar.md and figma-agent-chat-history.md. None of the renames in the first had been applied when Figma was checked on December 25, 2026, and no Chat history component was found.

Paste everything below the line into the Figma agent, with the Praxi DS (Prod) file open.

---

Bring the chat components in this file up to date, add our motion values to Foundations, and write a new changelog entry. Work through Parts 1 to 4 in order.

## Ground rules

- **Figma is the source of truth.** This prompt carries behavior worked out in a coded prototype, which is only a supplement. If a size, color, spacing or layout here differs from what Figma already has, keep Figma's and list the difference in your report. The exceptions are the changes this prompt asks for by name.
- Use existing variables, text styles, effect styles and icons. Create new variables only in Part 2. Bind every fill, stroke, radius and text style; no raw hex values.
- `state/hover` (5%) and `state/active` (10%) already include their transparency. Bind them at 100% opacity.
- Work on the Components, Foundations, Sandbox and Changelog pages only, and only on what's named here. Don't change existing variable values, detach instances or publish the library.
- Before creating a component, check whether one with that name exists. If it does, update it.
- If something named here doesn't exist, skip that item, keep going, and report it.

## Part 1. Components page

Put new components in the section "Triage, workspaces & Advisor" (34:1053), next to ProjectTab. Enlarge the section if needed; nothing should overlap.

### 1.1 ChatTab (2071:29868)

- Rename the State value `Focused` to `Active`.
- The Hover and Active fills are raw black. Bind them to `state/hover` and `state/active`.
- The Fader in Hover is a gradient to a fixed light gray, so it breaks in Dark. Replace it with an alpha mask on the label. If you can't, leave it and report it.
- Description: "One chat on the Advisor bar. Hugs its title up to 150px, then truncates. When the bar is full, tabs share the width. Active: this chat is open. Show Indicator: it finished a turn while the user was elsewhere. The X hides the chat from the bar; it doesn't delete it."

### 1.2 ProjectTab (2071:30526)

- Rename the property `Property 1` to `State`, and its value `Open` to `Active`.
- Bind the Hover fill to `state/hover`, and the ChatCount fill to `state/active`. Bind the count text to `text/default`.
- Fix the Fader as in ChatTab.
- Add a boolean property `Show Indicator`, default off, for the hidden Indicator layer in Default and Hover. The dot replaces the folder icon, it doesn't sit beside it. One boolean can't show one layer and hide another, so if you can't do this cleanly, add a variant property `Indicator` (False, True) for Default and Hover instead. Active never shows it: the ChatTabs inside show their own.
- Description: "Groups the chats of one project, even when there is only one. Click to expand or collapse. Only one is expanded at a time, and opening a chat outside it collapses it. Hover shows how many of its chats are on the bar. While collapsed, the dot replaces the folder when a chat inside has a new reply. It never holds a chat that hasn't been sent yet."

### 1.3 Advisor bar (2078:33377)

- Its description is out of date (32px, notifications). Replace it with: "The 40px strip under the page: project and chat tabs, New Chat and Chat history, right-aligned. Holds up to 10 chats, counting the ones inside projects. Opening an 11th hides the last one on the right. Newest on the left. Drag to reorder."
- Rename the two layers called "Share" to "New Chat" and "Chat history".
- Don't touch Advisor bar/Launcher (34:1260). List where it's still used, so we can decide whether to retire it.

### 1.4 ChatHistory (new)

The popover that opens from the history button (`rotate-ccw-clock`) at the right end of the Advisor bar. It finds any chat, including ones hidden from the bar.

**ChatHistoryRow**, component set. Variant `State`: Default, Highlighted. Booleans `Show Indicator` and `Show Place`, both off. Text `Title`, `Place`, `Age`.

- Horizontal auto layout, 372 wide (Fill when placed), 32 high, padding 0 12 0 32, gap 10, centered vertically, `radius/lg`.
- Indicator: 8×8 circle, `ai/default`, absolute, 12 from the left, centered vertically.
- Title: Body/Default, `text/default`, Fill, one line, truncates.
- Place: Body/Default, `text/tertiary`, Hug. Reads "Current" for the open chat, "Chat bar" for others on the bar. Off for hidden chats.
- Age: Body/Default, `text/tertiary`, right-aligned, Hug, min width 36.
- Highlighted: `state/hover` fill. Default: no fill.

**ChatHistoryGroup**, component. Text `Label`. Boolean `Show Divider`, on.

- Vertical auto layout, 384 wide (Fill when placed), Hug height, gap 0: a 1px `line/default` divider, the label, then the rows.
- Label: Small/Label strong, `text/secondary`, padding 13 14 8 14. In the first group, turn the divider off and use 8 for the top padding.
- Rows: vertical auto layout, Fill, padding 0 6 6 6, gap 0.

**ChatHistory**, component set. Variant `State`: Default, Search, No results.

- Vertical auto layout, 384 wide, Hug height, max height 720, clip content. `bg/raised`, `radius/lg`, Elevation/2 Menu, 1px outside stroke `line/default`.
- The top row is the search field: Fill, 36 high, padding 0 14, 1px bottom border `line/default`. No box, fill or search icon. It stays put while the list scrolls. Caret: 1×16, `ai/default`.
- **Default:** placeholder "Chat history" in Body/Default, `text/secondary`. Groups below, first row Highlighted:
  - Today: "Purchase option classification", Current, 20min · "Let's chat about something new", Chat bar, 35min · "Revenue timing for annual plans", Chat bar, 36min, indicator on
  - 2 weeks ago: "Capitalised software costs", 15d, indicator on · "Segment reporting changes", 15d
  - 3 weeks ago: "Discount rate support", 25d
  - Older: "Year-end checklist", 4w · "Materiality for the quarter", 4mo
- **Search:** the field reads "lease" in `text/default`. One flat list, no groups or dividers, padding 6 0 with each row inset 6 left and right. "Discount rate for the Austin lease", Chat bar, 2h, indicator on (Highlighted) · "Short-term lease exemption", 16d
- **No results:** the field reads "leese agreement". No list, only "No chats match your search." in Body/Default, `text/tertiary`, padding 8 14 14 14.
- Description: "Every chat by age, including ones hidden from the bar. Opens above the history button, right edges aligned, 8px apart, with the field focused. Typing shows one list of matches, newest first. Up and Down move the highlight, Enter opens, Esc closes and returns focus to the button. Opening a hidden chat puts it back on the bar. Other groups: Yesterday, Earlier this week, Last week."

### 1.5 Composer

- **ComposerCTA (2078:33289):** bind the Hover fill to `state/hover`.
- **Composer group (2078:32610):** rename `Property 1` to `State`, `Default` to `New chat`, and `InProject` to `Project picked`. Add a third value, `Started`: only the Composer, with no row under it and no gradient. Replace the loose "Add to Project" and "Project Argus" frames with ComposerCTA instances. Rename the ChatCount frame that holds an X to "Clear project". Description: "New chat and Project picked are for a chat with no messages: the project can still be changed or cleared. Sending the first message makes the project permanent, and the group becomes Started."
- **Composer (13:190):** add to its description: "Enter sends, Shift + Enter adds a line. The effort menu opens above its button."

### 1.6 Advisor panel

- **Advisor panel/Header (34:1361):** three layers in each view are called "Close chat". Rename them, left to right: "More", "Switch position", "Hide chat". Check that the title centers vertically when `Show Project` is off; that is the header for a chat with no project. Description: "Top of an open chat. Docked shows Pin to sidebar; Sidebar shows Open in window. The X hides the chat from the bar; it doesn't delete it."
- **Project/Advisor panel (158:688):** State=Thread uses Composer group `Started`. State=New conversation uses `Project picked`, and its header reads "New Chat" with `Show Project` off, even though a project is picked.

### 1.7 Chat menus (new)

Build these three from Menu/Item (29:1130) instances, using the menu surface its description gives. If one already exists, update it.

- **Chat/More menu:** Rename Chat (`edit`), Fullscreen View (`open_in_full`), Question Log (`fact_check`), Export as PDF (`picture_as_pdf`), Conversation Knowledge (`menu_book`), Delete Chat (`delete`, State=Danger).
- **Composer/Effort menu:** 240 wide, with descriptions on. Standard is Selected.
  - Quick (`rocket_launch`): "Fastest responses with lighter models."
  - Standard (`sms`): "Balanced speed and depth. The most capable models handle drafting."
  - Detailed (`biotech`): "Deepest reasoning with the most capable models throughout."
- **Composer/Project menu:** one row per project: "Project Argus" (Selected, `folder-open`), "Lease review 2026" (`folder`).

### 1.8 Hover, pressed and focus notes

Don't add new variants. Add this to the descriptions of Button (9:147) and Icon button (9:185), keeping what's there:

- Button: "Hover: Primary uses accent/hover, Danger and Success darken 8%, the others add state/hover. Pressed: scales to 97%, and the unfilled ones add state/active. Keyboard focus: 2px focus/ring, 1px outside."
- Icon button: "Hover adds state/hover. Pressed scales to 97% and adds state/active, which also stays on while its menu is open. Keyboard focus: 2px focus/ring, 1px outside."

## Part 2. Foundations: motion

1. Create a variable collection `Motion` with one mode, `Value`:

| Variable | Type | Value | Description |
| --- | --- | --- | --- |
| `duration/fast` | Number | 120 | ms. Hover, small controls, anything closing |
| `duration/move` | Number | 150 | ms. Tabs changing place or size |
| `duration/base` | Number | 160 | ms. Menus and chat windows opening, button press |
| `duration/panel` | Number | 420 | ms. A new chat sliding over the open one |
| `ease/out` | String | cubic-bezier(0.23, 1, 0.32, 1) | The curve for movement, size and menus |
| `scale/press` | Number | 0.97 | Pressed buttons, and the size menus open from |

2. In the Foundations frame (18:1046), add a "Motion" block after Spacing, built like the Spacing block: name, value, use.
3. If the Color block doesn't show `state/hover`, `state/active` and `state/line`, add them.

## Part 3. Sandbox page: show it in place

Duplicate Index (2071:30248) three times in Build Pages (2038:35402), in clear space, enlarging the section if needed. Leave the original alone. In each copy, replace the loose ChatBar frame with an Advisor bar instance.

- **Index / Chat in window:** the panel is 400 wide and at most 640 high, over the page, its bottom edge 6 above the bar and its right edge aligned with the Active tab's. `radius/lg`, Elevation/2 Menu, 1px outside stroke `line/default`. Docked header.
- **Index / Chat in sidebar:** the panel is 420 wide, to the right of the page content, which narrows to make room. Sidebar header.
- **Index / Chat history open:** ChatHistory 8 above the history button, right edges aligned. The history button has a `state/active` fill.

## Part 4. Changelog page

Add a new spec block to the right of the December 24 one (2040:29965), 100 apart. Don't edit the December 24 entry. Paste the text between the markers, then:

- Turn component names into links to their nodes, as the December 24 entry does. Use the real IDs of what you created.
- Correct anything that doesn't match what you ended up with in Parts 1 and 2. Figma wins.
- Don't add anything you can't see in the file or in this prompt.

=== START ===

# Praxi frontend changelog · December 25, 2026

**Comparison:** [December 24 entry](https://www.figma.com/design/mHbg2zhWHoQHgjFIKf8TWh?node-id=2040-29965) → live Praxi design system, December 25, 2026.

**Scope:** the Advisor bar, open chats, Chat history, the composer's project and effort controls, state colors, and motion.

## Prompt for the frontend maintainer

Build the changes below on the existing Praxi frontend components. **Figma is the source of truth** for appearance, sizes, tokens and component states. A coded prototype exists as a supplement, to show behavior and timing. Where the two differ, follow Figma. Map Figma names to production APIs before editing, and preserve routing, permissions, data and accessibility. Don't promote Sandbox explorations. Report anything not specified here instead of guessing. Return the affected modules, token and variant mappings, and before/after evidence.

## Foundations

- **State colors:** the Color collection has three tokens the December 24 entry didn't list. `state/hover` is the theme's ink at **5%**, `state/active` the same ink at **10%**, for pressed, selected and open. `state/line` is **8%**, or **12%** in Dark. They are see-through, so they work on any surface. Don't add a second opacity.

| Token | Stone | Light | Dark |
| --- | --- | --- | --- |
| `state/hover` | #1C1917 / 0.05 | #101828 / 0.05 | #E3E5E9 / 0.05 |
| `state/active` | #1C1917 / 0.10 | #101828 / 0.10 | #E3E5E9 / 0.10 |
| `state/line` | #1C1917 / 0.08 | #101828 / 0.08 | #E3E5E9 / 0.12 |

- **Motion:** new collection. Use these instead of typing durations or curves into components.

| Token | Value | Use |
| --- | --- | --- |
| `duration/fast` | 120ms | Hover, small controls, anything closing |
| `duration/move` | 150ms | Tabs changing place or size |
| `duration/base` | 160ms | Menus and chat windows opening, button press |
| `duration/panel` | 420ms | A new chat sliding over the open one |
| `ease/out` | cubic-bezier(0.23, 1, 0.32, 1) | Movement, size and menus |
| `scale/press` | 0.97 | Pressed buttons, and the size menus open from |

## Components

| Component | Change |
| --- | --- |
| Advisor bar | 40px strip under the page: project and chat tabs, New Chat, Chat history. Replaces the 32px version |
| ChatTab | New. Default, Hover, Active, with an optional new-reply dot |
| ProjectTab | New. Default, Hover, Active (expanded around its chats), with an optional new-reply dot. Not the workspace's Project/Tab |
| ChatHistory | New. Default, Search, No results |
| Composer group | New. New chat, Project picked, Started |
| ComposerCTA | New. Default, Hover, ProjectAttached |
| Advisor panel/Header | More, Switch position and Hide chat. The project line is optional |
| Chat/More menu, Composer/Effort menu, Composer/Project menu | New, built from Menu/Item |
| Button, Icon button | Hover, pressed and focus are now specified in the descriptions |

## Behavior

### Advisor bar

- A chat with no project is a loose tab. A project's chats always sit in its ProjectTab, even when there is only one.
- New and reopened chats go on the left. A new project chat goes first inside its ProjectTab.
- The bar holds **10 chats**, counting those inside projects, expanded or not. Opening an 11th hides the last one on the right, never the one just opened.
- Hiding never deletes. The X on a tab, the X in the header and the 10-chat limit all do the same thing: the chat leaves the bar and stays in Chat history. A ProjectTab goes away with its last chat.
- One ProjectTab is expanded at a time. Opening one of its chats expands it. Opening any chat outside it, New Chat included, collapses it.
- Tabs hug their title up to **150px**, then truncate. When the bar is full they share the width, down to 40px.
- Drag to reorder. A project's chats only move inside their project, and other chats can't be dragged in.
- The dot appears when a chat finishes a turn while it isn't open. Opening the chat clears it. On a collapsed ProjectTab it replaces the folder icon.

### Where a chat opens

- **Window (default):** 400px wide, over the page, right edge aligned with its tab, kept inside the page. It can't be dragged on its own; it follows its tab.
- **Sidebar:** 420px, beside the page. Pinning needs 340px left for the page. Without that, the pin button is disabled and chats open in the window.
- The last choice is remembered, and every chat opens there.
- **Fullscreen** is temporary and isn't remembered.

### Putting a chat away

| Action | Result |
| --- | --- |
| Esc, or clicking the open chat's tab | Minimizes. The tab stays |
| Esc in fullscreen | Leaves fullscreen. The chat stays open |
| X in the header or on the tab | Hides the chat from the bar. It stays in Chat history |
| Delete Chat | Asks first, then deletes it everywhere |

An open menu or dialog takes Esc first.

### Projects

- Add to Project shows only until the first message. Until then the choice can be changed or cleared, the header says "New Chat", and the tab stays loose on the bar.
- Sending the first message puts the chat in the project: the header shows the project, the tab moves into its ProjectTab, and the project row under the composer goes away.
- After that the project is **permanent**. A chat can't be removed from it or moved to another. A chat started without a project stays without one.
- A chat takes its name from its first message, unless the user renamed it.

### Chat history

- Groups: Today, Yesterday, Earlier this week, Last week, 2 weeks ago, 3 weeks ago, Older. Empty groups don't show.
- The search field is focused on open and the first row is highlighted, ready for Enter.
- Search matches titles, newest first. If no title contains the text, its letters only need to appear in order, so "dscnt rte" finds "Discount rate".
- Opening a hidden chat puts it back on the bar.

### Motion

| When | What happens |
| --- | --- |
| Menu or Chat history opens | 160ms, from 97% size at its button |
| Menu or Chat history closes | 120ms. The page takes clicks as soon as it starts closing |
| Chat opens in the window | Rises 12px and fades in, 160ms |
| Switching chats in the sidebar or fullscreen | 120ms fade |
| New chat over an open one there | Slides up over it in 420ms while the old one shrinks to 95% and fades. Then a 2px `ai/default` ring on the composer fades out, showing where to type |
| ProjectTab expands or collapses | 150ms. Neighboring tabs and the open window move with it |
| Dragging a tab | Neighbors slide aside in 150ms, and the tab slides into place when dropped |
| Pressing a button | Scales to 97%, 160ms |
| Hover, switch thumb | 120ms |

- The slide is only for new chats, so it always means "this one is new".
- Motion can be interrupted. Reopening a closing menu, or pressing New Chat again mid-slide, continues from what's on screen.
- Moving a tab with the keyboard is instant.
- **Reduced motion:** chats and menus only fade, the old chat doesn't shrink, and tabs and pressed buttons don't animate their size or position.

### Keyboard and screen readers

| Key | Where | Does |
| --- | --- | --- |
| Enter or Space | ChatTab, ProjectTab | Opens the chat; expands or collapses the project |
| Delete or Backspace | ChatTab | Hides the chat. Focus moves to the next tab, or to New Chat |
| Alt + Left or Right | Any tab | Moves it. The new position is announced |
| Up, Down, Enter, Esc | Chat history | Moves the highlight, opens, closes |
| Esc | Open chat | Minimizes. Focus moves to its tab |

- Closing a menu returns focus to the button that opened it.
- Icon-only buttons keep accessible names: More, Pin to sidebar, Open in window, Exit full screen, Hide chat, Chat history.
- The dot is read as "new reply", and a ProjectTab's name includes its chat count. ChatTabs report pressed, ProjectTabs report expanded.
- Touch has no hover, so the open chat always shows its X.

## System notes

- **Permanent project:** enforce it on the server, not only in the interface. Save the project on the chat when the first message is sent, not when it's picked.
- **Permissions:** the bar and Chat history don't filter anything. Pass them only the chats and projects the user may see.
- **Bar contents:** which chats are on the bar, their order and the expanded project need saving. Where is an open question.
- **Window or sidebar:** the prototype remembers this per device.
- **New replies:** mark a chat unread when a turn finishes and that chat isn't the open one. Clear it when it opens.
- **Deleting:** also remove the chat from the bar, or it still counts toward the 10.

## Open questions

- What Question Log and Conversation Knowledge contain. Only their menu items are designed.
- The header for a chat with no project. The current reading is the title alone.
- Whether Add to Project can create a project. Today it only lists existing ones.
- Whether New Chat, pressed inside a project, starts in that project. Today it doesn't.
- Whether Chat history shows a chat's project.
- Where the bar's contents are saved, and whether they follow the user across devices.
- Whether Advisor bar/Launcher and its Cmd/Ctrl + J shortcut stay, now that New Chat is on the bar.

## Acceptance checks

1. Compare each component state with its Figma variant in Stone, Light and Dark. Hover, Active, dots and borders are visible in all three.
2. Open 11 chats, some in a project. The last one on the right is hidden and is still in Chat history.
3. Pick a project on a new chat. The header and tab don't change until the first message is sent. Afterwards the project can't be changed.
4. Open a chat in the window, pin it, reload, and open another. It opens in the sidebar. Repeat on a narrow page: it opens in the window.
5. Do everything in the keyboard table without a mouse. Focus is never lost.
6. Close a menu and click the page straight away. The click lands. Press New Chat twice quickly. Nothing jumps.
7. Turn on reduced motion and repeat. Chats and menus only fade.
8. Test long chat and project names, and a full bar at a narrow width.
9. Report unresolved Figma-to-production mappings. This is a Figma handoff, not a claim that production has changed.

=== END ===

## When you're done

- Check every new and changed component in Stone, Light and Dark.
- Check that existing instances kept their state after the renames, and that toggling each boolean leaves no empty gap.
- Read the changelog back and confirm every link opens the right node.
- Report: what you created and changed, with node IDs; where Figma differed from this prompt and what you kept; where Advisor bar/Launcher is still used; anything you skipped.
