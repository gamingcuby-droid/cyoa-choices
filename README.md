# CYOA Choices

A [Lumiverse](https://github.com/prolix-oc/Lumiverse) extension that puts **Five Paths** under each AI reply. No preset needed.

Tap a choice and its action goes into your message box. Edit it if you like, then press **Send**.

<img src="screenshot.png" alt="Five choice buttons under a reply in Lumiverse" width="300">

## The Five Paths

| Path | What it is |
| --- | --- |
| ♥ Heart | Acting on feeling |
| ◆ Wits | Noticing, planning, tricking |
| ▲ Force | Physical and direct |
| ❝ Voice | Words said out loud |
| ★ Wild | A surprise, dealt **face down**. Tap to flip it, tap again to use it. |

- **Danger dots** show how risky each path is, from 1 to 3.
- A **whisper** under each move hints at where it leans.
- **Let fate decide** picks a path for you.
- **Light animations:** cards deal in, the Wild card flips and fate spins before it lands. They play once and turn off if your device has reduced motion on.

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

- Turn off any CYOA option in your preset, or you will get two lists.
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
