# Live schema and login repair

Cloudflare D1 overview showed zero app tables. The failing query was the request-throttle insert into rate_limits, which runs before both public writes and login. Applied migrations/0001_initial.sql through the Cloudflare SQL console using only CREATE IF NOT EXISTS and INSERT OR IGNORE. Verified rate_limits, reaction_batches, sessions, totals, and wishes exist.

The runtime had a secret named aaforever rather than the expected environment key names. Added PRIVATE_USER_ID and PRIVATE_PASSWORD as encrypted runtime secrets, using the credentials already supplied by the owner. Existing secret values were not exposed or rotated.

Verified live sign-in opened the private bowl. Clicked Love once on the public site and reloaded the private page: exact total changed from zero to one, confirming successful live persistence. This left one test celebration in the production total.

Fixed the login heading's undefined --font-script reference to the shared --font-display. Added the concentric monogram circle, applied multiply blending like the guest monogram to remove the white rectangle, and added a compact layout for short screens. Matched the committed Worker name to aasavethedate and improved server-side error diagnostics.
