# Figma agent prompt: Chat bar

**Superseded by [figma-agent-parity.md](figma-agent-parity.md). Don't send this one.**

Chat history has its own prompt: figma-agent-chat-history.md.

Paste everything below the line into the Figma agent, with the Praxi DS (Prod) file open.

---

Update the chat bar components. Work on the Sandbox page only. Don't change the Components page, any variable values, or anything not named here. Reuse existing variables, text styles and icons; don't create new ones. If something named here doesn't exist, stop and tell me.

**1. ChatTab (component set 2071:29868)**

- Rename the State value `Focused` to `Active`. Keep Default and Hover.
- Replace the raw black fills with variables at 100% opacity: Hover uses `state/hover`, Active uses `state/active`. These variables already include the transparency.
- Keep the boolean `Show Indicator`. The 8px dot stays bound to `ai/default`.
- Keep the size: 28 high, padding 0 12 0 10, gap 6, max width 150, radius bound to the 4px radius variable, label truncating on one line.
- Hover keeps the 16px X (`text/muted`), 6px from the right edge. The fade under it must work in Stone, Light and Dark: use an alpha mask on the label instead of a gradient with a fixed color. If you can't mask it, leave the gradient and tell me.
- Set the component description: "One chat on the chat bar. Hugs its title up to 150px, then truncates; set to Fill when the row is full. The X hides the chat, it doesn't delete it. Active means its chat window is open. Show Indicator means it finished a turn while the user was elsewhere."

**2. ProjectTab (component set 2071:30526)**

- Rename the property `Property 1` to `State`. Rename its value `Open` to `Active`.
- Hover fill uses `state/hover`. The ChatCount badge fill uses `state/active`. No raw black.
- Add a boolean `Show Indicator` (default off) for Default and Hover. When it's on, the 8px dot (`ai/default`) shows instead of the folder icon, never next to it: space it as in ChatTab, 10 from the left edge and 6 before the name, with no 16px frame around it. If one boolean can't both show the dot and hide the folder, make `Show Indicator` a variant property (False, True) instead. In Active, keep the Indicator hidden: the ChatTabs inside show their own.
- Apply the same fade approach as ChatTab.
- The ChatTabs inside Active must be instances of ChatTab.
- Set the description: "Groups the chats that belong to one project, even when there is only one. Click to expand; only one ProjectTab is expanded at a time, and opening a chat outside it collapses it. Expanding and collapsing takes 150ms, ease-out. It never holds a "New Chat": a chat joins its project when its first message is sent. Hover shows how many of its chats are on the bar. Its chats can be reordered inside it but not dragged out."

**3. Chat window parts**

- ComposerCTA (2078:33289): the Hover fill is raw black at 5%. Bind it to `state/hover` at 100% opacity.
- Composer group (2078:32610): rename the property `Property 1` to `State`, with the values `New chat` (was Default) and `Project picked` (was InProject). Add a third value, `Started`: only the composer, with no row under it and no gradient behind it. Use ComposerCTA instances for the "Add to Project" and "Project Argus" buttons instead of loose frames. Set the description: "New chat and Project picked are for a chat with no messages yet; the project can still be changed or cleared. Sending the first message puts the chat in the project for good, and the group becomes Started."
- Advisor panel (158:688): use New chat in State=New conversation, and Started in State=Thread. In State=New conversation the header title is "New Chat" with `Show Project` off, even when a project is picked.
- Advisor panel/Header (34:1361): rename the three layers all called "Close chat" to "More", "Switch position" and "Hide chat". Set the description: "Top of a chat window. Docked shows Pin to sidebar; Sidebar shows Open in window. X hides the chat from the chat bar, it doesn't delete it. Esc minimizes. More opens: Rename Chat, Fullscreen View, Question Log, Export as PDF, Conversation Knowledge, Delete Chat."
- Turn `Show Project` off on a Header instance and check that the title centers vertically. That is the header for a chat with no project.

**When you're done**

- Check ChatTab and ProjectTab in Stone, Light and Dark. Hover, Active and the borders must be visible in all three.
- Check that existing instances of ChatTab and ProjectTab kept their state after the renames.
- List what you created and changed with node IDs, and anything you couldn't do. Don't publish the library.
