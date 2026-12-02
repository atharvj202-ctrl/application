# Why People Buy: applications

Application pages for people who want to work with Atharv Joshi.
Live at **https://apply.whypeoplebuy.xyz**

| Role | Page | Answers go to |
|---|---|---|
| Creative writers & scriptwriters | [/creative-writers/](https://apply.whypeoplebuy.xyz/creative-writers/) | Google Form "Why People Buy - Creative Writers Application (responses)" in Atharv's Google Drive |

## Where the answers go

Each page sends its answers to a Google Form in Atharv's Google Drive. Nobody fills that form directly; it is only the inbox.

- Open the form in Google Drive, then the **Responses** tab, to read applications one by one.
- Click **Link to Sheets** in that tab to get every application in a spreadsheet.
- In Responses, use the ⋮ menu, then **Get email notifications for new responses**, to get an email each time someone applies.

## Previewing a form

Add `?preview` to any application link, for example `apply.whypeoplebuy.xyz/creative-writers/?preview`, to click through every part without answering. Sending is switched off in preview, so nothing reaches the responses.

## Adding a new role

1. Create a Google Form in Drive with one **Paragraph** question per field, plus a first question called **Role**. Make no question required, and publish it to "Anyone with the link".
2. Open the form's live link and get the field IDs. In the browser console, run:
   `FB_PUBLIC_LOAD_DATA_[1][1].map(q => [q[1], 'entry.' + q[4][0][0]])`
   The form's `formResponse` address is the live link with `viewform` replaced by `formResponse`.
3. Copy `creative-writers/` to a new folder, for example `designers/`.
4. In the copy, set `data-action` to the new `formResponse` address, `data-key` to the folder name and `data-prefix` to a short code. Then rewrite the questions, setting each `name="entry.…"` to the matching field ID.
5. Add the role to the list in `index.html`.

Shared styles and logic live in `assets/`, so every role keeps the same look.

## Files

- `index.html`: list of open roles
- `creative-writers/`: the creative writers & scriptwriters application
- `assets/css/apply.css`, `assets/js/apply.js`: shared look and submit logic
- `CNAME`: the custom domain, apply.whypeoplebuy.xyz
