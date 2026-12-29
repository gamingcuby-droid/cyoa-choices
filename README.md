# CYOA Choices

A [Lumiverse](https://github.com/prolix-oc/Lumiverse) extension that puts **Five Paths** under each AI reply. It works with any preset, or none.

Tap a choice and its action goes into your message box. Edit it if you like, then press **Send**.

<img src="screenshot.png" alt="Five choice buttons under a reply in Lumiverse" width="300"> <img src="settings.png" alt="The CYOA Choices settings tab" width="300">

## The Five Paths

| Path | What it is |
| --- | --- |
| Heart | Acting on feeling |
| Wits | Noticing, planning, tricking |
| Force | Physical and direct |
| Voice | Words said out loud |
| Wild | A surprise, dealt **face down**. Tap to flip it, tap again to use it. |

- **Danger dots** show how risky each path is, from 1 to 3.
- A **whisper** under each move hints at where it leans.
- **Let fate decide** picks a path for you.
- **New choices** swaps the set for a fresh one and keeps the story reply as it is.
- **Nudge** lets you say what you want first. Tap a quick one like *Flirtier*, or type your own, such as "let me escape". It only affects that one set.
- **Deal choices** shows up when a reply has none, such as a character's greeting.
- **Deal the missing 2** shows up when the AI skipped some paths. It fills the gaps and keeps the cards you have.
- **Light animations:** cards deal in, the Wild card flips and fate spins before it lands. They play once and turn off if your device has reduced motion on.

## Settings

Tap the sliders button under the choices, or open the **CYOA** tab in the sidebar.

| Setting | What it does |
| --- | --- |
| Show choices | Turns everything on or off. |
| Paths | Pick which 3 to 5 paths you get. |
| Mood | **Adaptive** reads your last message and matches its mood and the way you write. Romance, Comedy, Action and Horror do that too, but lean their own way. |
| Length | Short (one sentence) or detailed (two or three). |
| Point of view | Match how you write, or always use I, You or They. |
| Who writes the choices | The story model, or a separate connection and model. |

### Using a separate model

Pick a connection, then a model if you want a different one from that connection's default. Your story model then only writes the story, with no CYOA instructions in its prompt. The other model reads the recent story (up to 14 messages) and writes the choices. A small, fast model works well.

## Install

1. In Lumiverse, open the **Extensions** panel.
2. Tap **Install Extension** and paste:

   ```
   https://github.com/gamingcuby-droid/cyoa-choices
   ```

3. Allow the permissions and turn the extension on.
4. Refresh the page and send a message.

## Updating

In the **Extensions** panel, tap update on CYOA Choices, then refresh the page.

Coming from version 2? The new `generation` permission is optional. Everything from before works without it, and you are asked for it the first time you tap **New choices**.

## Permissions

| Permission | Why |
| --- | --- |
| `interceptor` | Asks the AI to end its reply with 5 choices. |
| `chat_mutation` | Reads the latest reply to make the buttons, and recent messages when choices are written separately. The extension does not change your messages. |
| `generation` | Optional. Needed for **New choices**, **Nudge**, **Deal choices** and a separate model. |

## Tips

- Turn off any CYOA option in your preset, or you will get two lists.
- With the default settings, choices arrive with the normal reply, so there is no extra AI request.
- **New choices**, **Nudge** and **Deal choices** use one AI request per tap. A separate model uses one per reply. If the AI skips a path, it is asked once more.
- Old choice lists are removed from what is sent to the AI, to save tokens.
- Choices only show under the newest reply.
- Choices stay put when another extension edits the reply, such as Swarm Studio adding a picture or Sim Tracker adding a tracker.

## Change the kind of choices

Most things are in the settings tab. To change the wording itself, edit `PATHS`, `MOODS`, `VOICES` and `rules()` at the top of [`dist/backend.js`](dist/backend.js). Keep the format inside `<cyoa>` as it is. Then raise `version` in `spindle.json` and update the extension in Lumiverse.

## No buttons?

- Check that **Show choices** is on in the CYOA tab.
- Check that `interceptor` and `chat_mutation` are allowed, then turn the extension off and on.
- Refresh the page.
- Tap **Deal choices**. Some models skip the list now and then.
- Using a separate model? Any error shows in red under the button. Try again or pick another model.
- If replies get cut off before the choices, raise the max response length in your settings.
