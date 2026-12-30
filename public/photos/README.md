# Where to put the photos

Copy your own photos into **this folder** using the filenames below. The site
finds them automatically when the page is refreshed. You can add one photo at
a time. Missing files keep their decorative placeholders.

Use JPG, JPEG, PNG, WebP or AVIF. The examples use `.jpg`, but any supported
extension works. Keep the filename before the extension exactly as shown.

| Filename | Where it appears | Suggested crop |
| --- | --- | --- |
| `groom-portrait.jpg` | Groom's portrait in the couple introduction | Vertical, face near the upper center |
| `bride-portrait.jpg` | Bride's portrait in the couple introduction | Vertical, face near the upper center |
| `story-01-first-meeting.jpg` | First Meeting story chapter | Wide landscape |
| `story-02-first-conversation.jpg` | First Conversation story chapter | Wide landscape |
| `story-03-falling-in-love.jpg` | When We Fell in Love story chapter | Wide landscape |
| `story-04-engagement.jpg` | Beginning of Forever story chapter | Wide landscape |
| `gallery-01.jpg` | Gallery memory 01 | Landscape or square |
| `gallery-02.jpg` | Gallery memory 02 | Landscape or square |
| `gallery-03.jpg` | Gallery memory 03 | Landscape or square |
| `gallery-04.jpg` | Gallery memory 04 | Landscape or square |
| `gallery-05.jpg` | Gallery memory 05 | Landscape or square |
| `gallery-06.jpg` | Gallery memory 06 | Landscape or square |
| `closing-couple.jpg` | Final screen's couple portrait | Vertical, both faces near the center |

For example, put a photo at `public/photos/groom-portrait.jpg`, refresh the
website, and the groom's placeholder becomes that photo. No code change is
needed for these filenames. If several extensions exist for the same slot,
JPG takes precedence, followed by JPEG, PNG, WebP and AVIF.

To use a different filename or HTTPS image URL, set its path in
`public/config.js`. For example, set `groom.photo` to
`"/photos/my-portrait.jpg"`. Explicit paths override automatic discovery.
The closing photo falls back to the first available gallery photo if omitted.

Use photos you have permission to publish. Anything committed to a public
repository can be downloaded by anyone. Keep private photos out of public
repositories and use an appropriately restricted hosting setup if needed.
