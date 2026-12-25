# CYOA Choices

A [Lumiverse](https://github.com/prolix-oc/Lumiverse) extension that adds **5 detailed, tappable choices** under each AI reply. No preset needed.

Tap a choice and its action goes into your message box. Edit it if you like, then press **Send**.

<img src="screenshot.png" alt="Five choice buttons under a reply in Lumiverse" width="300">

## What you get

- A line at the top saying what is pressing on your character right now.
- Five different routes, each with a tag (safe, social, tactical and so on).
- A short note on each one: the intent, the mood and what it could cost.
- The fifth choice is always the risky one, marked in red.

## Install

1. In Lumiverse, open the **Extensions** panel.
2. Tap **Install Extension** and paste:

   ```
   https://github.com/gamingcuby-droid/cyoa-choices
   ```

3. Allow both permissions and turn the extension on.
4. Refresh the page and send a message.

## Updating

In the **Extensions** panel, tap update on CYOA Choices, then refresh the page.

## Permissions

| Permission | Why |
| --- | --- |
| `interceptor` | Asks the AI to end its reply with 5 choices. |
| `chat_mutation` | Reads the latest reply to make the buttons. The extension does not change your messages. |

## Tips

- Turn off any CYOA option in your preset, or you will get two lists. In KittyLotus's preset, set **Next-Action Choices (CYOA)** and **DM Action Choices** to **Off**.
- Choices arrive with the normal reply, so there is no extra AI request.
- Old choice lists are removed from what is sent to the AI, to save tokens.
- Choices only show under the newest reply.

## Change the kind of choices

Edit the text in `PROMPT` at the top of [`dist/backend.js`](dist/backend.js). Keep the format inside `<cyoa>` as it is. Then raise `version` in `spindle.json` and update the extension in Lumiverse.

## No buttons?

- Check that both permissions are allowed, then turn the extension off and on.
- Refresh the page.
- Swipe to get a new reply. Some models skip the list now and then.
- If replies get cut off before the choices, raise the max response length in your settings.

## Credit

The detailed choice style takes inspiration from the CYOA in KittyLotus's Lumiverse preset.
