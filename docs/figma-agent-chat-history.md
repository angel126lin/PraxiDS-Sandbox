# Figma agent prompt: Chat history

**Superseded by [figma-agent-parity.md](figma-agent-parity.md). Don't send this one.**

Paste everything below the line into the Figma agent, with the Praxi DS (Prod) file open.

---

Build the Chat history component set, with two states: Default and Search. It is the popover that opens from the history button (`rotate-ccw-clock`) at the right end of the chat bar. People use it to find and reopen any chat, including ones hidden from the bar.

**Ground rules**

- Work on the Sandbox page, in clear space near the ChatTab component set (2071:29868). Don't change the Components page, variable values, or any existing component.
- Use existing variables, text styles, effect styles and icons only. Every fill, stroke, radius and text must be bound; no raw hex values. If something named here doesn't exist, stop and tell me.
- Use auto layout everywhere. The only absolute layer is the indicator dot.
- First check whether components named ChatHistoryRow or ChatHistory already exist. If they do, update them to match this instead of making duplicates, and tell me.

**1. Component set: ChatHistoryRow**

Variant property `State`: Default, Highlighted.
Boolean properties: `Show Indicator` (default off), `Show Place` (default off).
Text properties: `Title` ("Test project issue message"), `Place` ("Chat bar"), `Age` ("15d").

- Frame: horizontal auto layout, 372 wide (set to Fill when placed), 32 high fixed, padding 0 12 0 32, gap 10, items centered vertically, 8px radius variable.
- Indicator: 8×8 circle, fill `ai/default`, absolute position, 12 from the left, vertically centered. Shown by `Show Indicator`. It means the chat has a new reply.
- Title: Body/Default, `text/default`, Fill width, one line, truncates with an ellipsis.
- Place: Body/Default, `text/tertiary`, Hug, one line. Shown by `Show Place`. Its text is "Current" for the open chat or "Chat bar" for a chat on the bar. Hidden chats show nothing.
- Age: Body/Default, `text/tertiary`, right-aligned, Hug with min width 36.
- Default: no fill. Highlighted: `state/hover`. The variable already includes its transparency, so leave opacity at 100%.
- Description: "One chat in Chat history. Highlighted is the row under the pointer, or the row Enter will open. The dot means a new reply."

**2. Component: ChatHistoryGroup**

Text property `Label` ("Today"). Boolean property `Show Divider` (default on).

- Vertical auto layout, 384 wide (Fill when placed), Hug height, gap 0.
- Divider: 1px line, full width, `line/default`. Shown by `Show Divider`; turn it off for the first group.
- Label: Small/Label strong, `text/secondary`, in a frame with padding 13 14 8 14. For the first group, override the top padding to 8.
- Rows: vertical auto layout, Fill width, padding 0 6 6 6, gap 0, holding ChatHistoryRow instances set to Fill.

**3. Component set: ChatHistory**

Variant property `State`: Default, Search. Text property `Query` ("lease"), used in Search only.

Shared by both states:

- Vertical auto layout, 384 wide fixed, Hug height, max height 720, gap 0, clip content on.
- Fill `bg/raised`, 8px radius variable, effect style Elevation/2 Menu, 1px outside stroke `line/default`.
- Search field at the top: horizontal auto layout, Fill width, 36 high, padding 0 14, items centered, 1px bottom border `line/default`. It has no box, no fill and no search icon: the header is the input. It stays in place when the list scrolls.
- List below it: vertical auto layout, Fill width, Hug height, vertical scrolling.

State = Default:

- The field is empty and focused. Show a 1×16 caret in `ai/default`, then the placeholder "Chat history" in Body/Default, `text/secondary`.
- The list holds ChatHistoryGroup instances. The first row of the first group is Highlighted.
  - Today (`Show Divider` off): "Purchase option classification", Current, 20min (Highlighted) · "Let's chat about something new", Chat bar, 35min · "Revenue timing for annual plans", Chat bar, 36min, indicator on
  - 2 weeks ago: "Capitalised software costs", 15d, indicator on · "Segment reporting changes", 15d
  - 3 weeks ago: "Discount rate support", 25d
  - Older: "Year-end checklist", 4w · "Materiality for the quarter", 4mo

State = Search:

- The field shows the `Query` text in Body/Default, `text/default`, with the caret right after it.
- The list is flat: no group labels and no dividers, only matching ChatHistoryRow instances, padding 6 on all sides, gap 0. The first result is Highlighted.
  - "Discount rate for the Austin lease", Chat bar, 2h, indicator on (Highlighted) · "Short-term lease exemption", 16d
- Add a boolean property `No Results` (default off). When on, it hides the results and shows one line, "No chats match your search.", Body/Default, `text/tertiary`, padding 14.

Description for the set: "Every chat by age, including ones hidden from the chat bar. Opens above the history button, aligned to its right edge, with the field focused. Typing switches to Search: a flat list of matching titles, newest first; a typo with dropped letters still finds the chat. Up and Down move the highlight, Enter opens the chat, Esc closes. Clearing the field returns to Default. Opening a hidden chat puts it back on the bar. Other possible groups: Yesterday, Earlier this week, Last week."

**4. Show it in place**

- Put the two variants side by side, 40 apart, Default first.
- Duplicate the Index frame (2071:30248), name the copy "Index / Chat history open", and place a ChatHistory instance 8 above the history button with their right edges aligned. Give the history button its active look, `state/active`. Don't edit the original frame.

**When you're done**

- Check both states in Stone, Light and Dark. The highlighted row, dividers and outer border must be visible in all three.
- Check that a long title truncates before the place label and the age, and that toggling each property leaves no empty gap.
- List what you created or changed with node IDs, and anything you couldn't do. Don't publish the library.
