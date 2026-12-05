# Reflection

*Draft written by the AI assistant from the project record; to be read and corrected by the author before release.*

**From the first prompt to launch.** I treated this project as vibe coding: I was the product owner and the tester,
and the AI assistant was the developer. I wrote down the content myself: my name in three languages, KBTU and
Information Systems, my school, six subjects, my sport results, two projects and my plans. I also agreed that my phone,
address, grades and documents stay off the site. The assistant turned this into the first version, and I
accepted its dark "pit lane" design because it matches my interest in cars and motorsport. I kept the site without a
login, a form or a database, because a personal page does not need them, and every extra part is one more thing that
can break or leak data.

**What changed on the way.** I found the first real defect myself: in Safari on a MacBook the bottom of my name was
cut off, while the assistant had only checked in Chrome. I sent a screenshot, the assistant fixed a clipping rule, and
I confirmed the fix in Safari. It taught me that "works on one screen" is not a test. I handled my accounts myself: I
logged in to GitHub and the hosting with my own passwords, never gave them to the AI, chose the subdomain and made sure
the commits carry my own name. After the first upload I asked for a code review. It returned eight findings with suggested
decisions, and I went through them and approved the result: five accepted, one corrected and two rejected. The most useful were
the mobile menu that could not be used with the keyboard and the host caching CSS and JavaScript for 30 days. For R-05
I chose the simpler of the two fixes the AI offered: links now open in the same tab instead of adding a hidden warning in
three languages.

**What I verified.** I did the manual checks myself: Safari on the MacBook, the live site on my phone, and every
Kazakh and Russian text, which I read and approved. I ran a user test with my younger brother, who completed four
tasks without any hints. The assistant added 33 automated Playwright checks; the new ones fail on the
old code, so they really test something, and a mutation check broke the site three times on purpose and all three
breaks were caught. After upload the live site was checked over HTTPS in all three languages, on a phone-size screen,
with the 404 page and the security headers.

**Remaining limitations.** Without JavaScript the site is only in English. Automated tests run only in Chromium;
Safari was checked by hand, and the list fix for VoiceOver was not checked with a real screen reader. The translations
were read only by me. The free hosting has no uptime guarantee and shows its own browser check on the first visit.
The requirements document was written after the first version, not before it, and no checkpoint with the teacher took
place, so nothing here was approved during the work.

**Next improvement.** First I would run the site with VoiceOver and add WebKit to the automated tests, because Safari
is where the only real visual bug appeared. After that I would publish the Lost & Found project when it has a public
version, and next time I would write the requirements first and show them to the teacher before generating any code.
