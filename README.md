# Odisha Handloom Exports

Portfolio website for Odisha Handloom Exports, Bhubaneswar: handwoven scarves and fabrics. Plain HTML, CSS and JavaScript, no build step.

## Editing content
Open `admin.html` on the live site. Edit, press **Preview**, then **Publish**.
Publishing needs a GitHub fine-grained token limited to this repository with *Contents: Read and write*.
All text and image paths live in `content/site.json`.

## Enquiry form
Uses formsubmit.co to deliver to the email set in the admin panel.
The first submission after changing the email sends an activation link to that address; click it once.

## Run locally
`python -m http.server 4173`, then open http://localhost:4173

## Photos
Product photos are our own. Other photos are from Wikimedia Commons, credited on `credits.html`.
