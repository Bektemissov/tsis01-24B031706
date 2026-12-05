# Reflection

*Draft written by the AI assistant from the project record; to be read and corrected by the author before release.*

**From the first prompt to launch.** My first idea was the wrong one. I asked the assistant to make "the same site"
as another student's, only with a different design. The assistant refused and explained that very similar personal
sites make both authors fail the course. So I started again from my own facts: my name in three languages, KBTU and
Information Systems, my school, six subjects, my sport results, two projects and my plans. From this the assistant
generated the first version: one page with numbered sections, Kazakh, Russian and English, and a dark "pit lane" look
that comes from my interest in cars and motorsport. The site never got a login, a form or a database, because a
personal page does not need them, and every extra part is one more thing that can break or leak data.

**What changed on the way.** The first real problem was found by me, not by the AI: in Safari on a MacBook the bottom
of my name was cut off. The assistant had only checked in Chrome. The cause was a clipping rule used for an animation,
and the fix was small, but it taught me that "works on my screen" is not a test. The second change was about accounts.
I asked how to give the assistant my GitHub and hosting passwords; it refused to take them, and I logged in myself.
Because the computer belongs to someone else, the commits were set to my own name and GitHub no-reply address. The
third change came from the code review: eight findings, five accepted, one corrected and two rejected. The most useful
was that the mobile menu could not be used properly with the keyboard, and that the host caches CSS and JavaScript for
30 days, which could show old files after an update. For R-05 I chose a simpler fix than the AI suggested: links now
open in the same tab instead of adding a hidden warning in three languages.

**What I verified.** The site has 33 automated Playwright checks, and I checked that the new ones fail on the old
code, so they really test something. A mutation check broke the site three times on purpose and all three breaks were
caught. By hand I checked Safari, my phone on the live site and all Kazakh and Russian text, and my younger brother
completed four tasks on the site without any hints. After upload the live site was checked over HTTPS in all three
languages, on a phone-size screen, with the 404 page and the security headers.

**Remaining limitations.** Without JavaScript the site is only in English. Automated tests run only in Chromium;
Safari was checked by hand, and the list fix for VoiceOver was not checked with a real screen reader. The translations
were read only by me. The free hosting has no uptime guarantee and shows its own browser check on the first visit.
The requirements document was written after the first version, not before it, and no checkpoint with the teacher took
place, so nothing here was approved during the work.

**Next improvement.** First I would run the site with VoiceOver and add WebKit to the automated tests, because Safari
is where the only real visual bug appeared. After that I would publish the Lost & Found project when it has a public
version, and next time I would write the requirements first and show them to the teacher before generating any code.
