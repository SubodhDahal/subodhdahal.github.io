---
title: "Blog: applied AI, software, self-hosting and travel notes"
description: "Notes by Subodh Dahal on applied AI and LLMs, software, self-hosting, NixOS, automation, developer tools, photography and hiking."
canonical_url: "https://subodhdahal.com/blog/"
meta:
  "og:description": "Notes by Subodh Dahal on applied AI and LLMs, software, self-hosting, NixOS, automation, developer tools, photography and hiking."
  "og:image": "https://subodhdahal.com/_og/s/o_1b315d858410d2b3.png"
  "og:image:height": "600"
  "og:image:type": image/png
  "og:image:width": "1200"
  "og:title": "Blog: applied AI, software, self-hosting and travel notes"
  "twitter:description": "Notes by Subodh Dahal on applied AI and LLMs, software, self-hosting, NixOS, automation, developer tools, photography and hiking."
  "twitter:image": "https://subodhdahal.com/_og/s/o_1b315d858410d2b3.png"
  "twitter:title": "Blog: applied AI, software, self-hosting and travel notes"
---

> Index of every page on this site: [llms.txt](https://subodhdahal.com/llms.txt)

# **Blog Articles **

*Notes on software, automation, and the tools I build with. *

- [<h2>**Turning an Amazon Echo Show 5 into a Home Assistant display with LineageOS and Kiosk Satellite**</h2>

  I replaced Fire OS on a second-generation Echo Show 5 with a LineageOS image built for Kiosk Satellite. How the unlock and the upgrade went, what its hardware does in my office now, and what's still flaky.**self-hosting****home assistant****smart home****Dec 24, 2026**](https://subodhdahal.com/blog/echo-show-home-assistant-kiosk-satellite/)
- [

  Post 2 of 2 · German name redaction benchmark<h2>**How I benchmarked name redaction in German text: models, data, scoring and detailed results**</h2>

  The method and detailed results behind my German name redaction benchmark: which 14 models and five datasets I used, how I scored a name as leaked, the full tables, what tuning one model bought, and where the numbers stop being reliable.**applied ai****privacy****pii****ner****benchmark****Dec 7, 2026**](https://subodhdahal.com/blog/german-name-redaction-benchmark-method/)
- [

  Post 1 of 2 · German name redaction benchmark<h2>**Keeping names in German text out of LLM prompts: an independent test of 14 open models, and the pair I'd run**</h2>

  An independent test of 14 open PII and NER models on person names in German text, including vendor models on data their makers didn't tune for: which ones leak, which pair to run, what a staff list from HR adds, and how I'd roll the step out in front of an LLM.**applied ai****privacy****pii****ner****benchmark****Dec 7, 2026**](https://subodhdahal.com/blog/german-name-redaction-benchmark/)
- [<h2>**Agent guardrails for rules that depend on environment state**</h2>

  Most AI agent guardrails block a pattern, like a force push. The rule that cost me depended on whether another app was running. How I enforce it in a pi extension, why it fails open, and why every block needs to name the safe alternative.**applied ai****developer productivity****automation****Dec 1, 2026**](https://subodhdahal.com/blog/agent-guardrails-environment-state/)
- [<h2>**Why I let AI agents change my OS only through Nix**</h2>

  AI agents make it trivial to change your operating system and hard to remember what they changed. Here's why I manage NixOS and macOS from one Nix config in Git.**nixos****nix****nix-darwin****ai****developer productivity****Nov 26, 2026**](https://subodhdahal.com/blog/configuring-my-os-with-nix-in-the-age-of-ai/)
- [<h2>**A browser tool that puts every carousel photo on the same white mat, like a gallery print**</h2>

  Instagram can keep each photo's original aspect ratio in a carousel, but I prefer a white canvas with even borders. I built a page that pads every image onto one shared canvas, entirely in the browser.**tools****instagram****photography****Nov 25, 2026**](https://subodhdahal.com/blog/instagram-carousel-padding-tool/)
- [<h2>**Getting Handy speech-to-text to type on NixOS and COSMIC, and to use my eGPU**</h2>

  Handy's shortcut did nothing, and after I fixed that, nothing got typed. A Wayland shortcut, a microphone, the paste method and an autostart file caused it, and the GPU did not.**troubleshooting****nixos****cosmic****wayland****speech-to-text****egpu****Nov 19, 2026**](https://subodhdahal.com/blog/handy-speech-to-text-nixos-cosmic-egpu/)
- [<h2>**Getting a Razer Core X eGPU to work after login on NixOS, without timing the boot**</h2>

  My Razer Core X eGPU only worked if I timed it against boot. On NixOS the NVIDIA driver rejected the hotplugged card. PCI kernel parameters and a device node fixed it.**troubleshooting****nixos****egpu****thunderbolt****nvidia****linux****Nov 18, 2026**](https://subodhdahal.com/blog/razer-core-x-egpu-hotplug-nixos/)
- [<h2>**Stop stashing half-finished work: use Git worktrees and Worktrunk**</h2>

  Git worktrees keep separate branches checked out at once. Worktrunk automates per-worktree setup. The same isolation also works for parallel AI agents.**git****worktrees****worktrunk****developer productivity****command line****workflow****Aug 16, 2026**](https://subodhdahal.com/blog/worktrees-with-worktrunk/)
- [<h2>**Self-Hosting my Git forge with Forgejo**</h2>

  Why I moved away from GitHub and chose a lightweight, community-driven alternative**homelab****open source****self-hosting****workflow****Apr 29, 2026**](https://subodhdahal.com/blog/self-hosting-my-git-forge/)
- [<h2>**Curating my own reading and discovery feed with RSS**</h2>

  Taking concrete steps away from algorithms using FreshRSS, self-hosted tools, and a pipeline built for me.**homelab****open source****self-hosting****workflow****Feb 8, 2026**](https://subodhdahal.com/blog/reading-and-discovery-feed-curation/)
- [<h2>**Fixing my broken Docker Immich+Traefik setup**</h2>

  Photo indexing failed in my Immich+Traefik setup. I'd misconfigured my Docker networking. Here's how I figured it out and what I changed.**homelab****networking****Oct 31, 2025**](https://subodhdahal.com/blog/fixing-docker-immich-traefik-setup/)
- [<h2>**Quickly outline large JSON responses with a custom jq function**</h2>

  Use jq to automatically map and visualize the structure of large JSON responses, perfect for exploring undocumented endpoints.**jq****json****command line****automation****developer productivity****Oct 19, 2025**](https://subodhdahal.com/blog/jq-json-outline/)
- [<h2>**Why I added RSS feeds to my blog (and how I did it in Nuxt 3)**</h2>

  How I built RSS and Atom feed support for my Nuxt 3 website to let readers follow my content without social media algorithms.**nuxt****web development****tutorial****Aug 31, 2025**](https://subodhdahal.com/blog/setting-up-rss-atom-feeds-nuxt3/)
- [<h2>**Revisiting my Stream Deck for music control**</h2>

  How I turned my neglected Stream Deck into a useful tool for controlling YouTube Music without breaking my workflow.**productivity****developer productivity****automation****home-office****Jun 7, 2025**](https://subodhdahal.com/blog/stream-deck-youtube-music/)
- [<h2>**fzf + fabric: Smart selection for LLM patterns and models**</h2>

  Pick patterns and models for fabric, the AI prompt tool, from an interactive fzf menu instead of memorizing their names.**developer productivity****May 24, 2025**](https://subodhdahal.com/blog/ai-pattern-selection-in-fabric/)
- [<h2>**Effortless configuration syncing with GNU Stow and Git: a software engineer's workflow**</h2>

  Use GNU Stow and Git to keep config files in sync across Linux and macOS. Keep them in one repo with full history, and set up new machines in minutes.**developer productivity****Jan 12, 2025**](https://subodhdahal.com/blog/effortless-configuration-syncing-with-gnu-stow/)
- [<h2>**My 2023 travels: A visual journey**</h2>

  Looking back at the best pictures from my travel adventures in 2023**personal****travel****photography****Jan 1, 2024**](https://subodhdahal.com/blog/2023-travels-visual-journey/)
- [<h2>**Re-living memories through proper media organization**</h2>

  Organizing media such as photos and videos can bring back cherished memories and help relive them. Here's my approach to organizing my digital media collection.**personal****technology****Feb 6, 2023**](https://subodhdahal.com/blog/reliving-memories-through-proper-media-organization/)
- [<h2>**Looking back: My 2022 in review**</h2>

  From new adventures and memories to lessons learned and personal growth, this year has been a year of discovery. Here's my 2022 in review.**personal****travel****Dec 31, 2022**](https://subodhdahal.com/blog/2022-in-review/)
- [<h2>**Git and the command-line: Take your workflow to the next level**</h2>

  Some tips on how to improve your Git productivity using the command-line**programming****developer productivity****Dec 18, 2022**](https://subodhdahal.com/blog/git-and-command-line-next-level-workflow/)
- [<h2>**Hiking Tsho-Rolpa lake trail in Nepal**</h2>

  Details of my hiking journey to the Tsho-Rolpa glacial lake in Nepal 🇳🇵, situated at 4,580m from sea level**travel****Jan 22, 2022**](https://subodhdahal.com/blog/hiking-tsho-rolpa-lake-trail-in-nepal/)

```json
{"@context":"https://schema.org","@graph":[{"@id":"https://subodhdahal.com/#website","@type":"WebSite","description":"Subodh Dahal is an engineering manager in Stuttgart who leads product and platform teams, builds LLM features and agentic coding workflows, and stays hands-on.","inLanguage":"en","name":"Subodh Dahal","url":"https://subodhdahal.com","publisher":{"@id":"https://subodhdahal.com/#identity"}},{"@id":"https://subodhdahal.com/blog/#webpage","description":"Notes by Subodh Dahal on applied AI and LLMs, software, self-hosting, NixOS, automation, developer tools, photography and hiking.","name":"Blog: applied AI, software, self-hosting and travel notes","url":"https://subodhdahal.com/blog/","@type":["WebPage","CollectionPage"],"breadcrumb":{"@id":"https://subodhdahal.com/blog/#breadcrumb"},"isPartOf":{"@id":"https://subodhdahal.com/#website"},"potentialAction":[{"@type":"ReadAction","target":["https://subodhdahal.com/blog/"]}]},{"@id":"https://subodhdahal.com/#identity","@type":"Person","description":"Engineering manager who leads product and platform teams and stays close to the code. Builds LLM features and agentic coding workflows in production.","jobTitle":"Engineering Manager","name":"Subodh Dahal","url":"https://subodhdahal.com","alumniOf":[{"@type":"CollegeOrUniversity","name":"Fachhochschule Kiel"},{"@type":"CollegeOrUniversity","name":"Tribhuvan University"}],"homeLocation":{"@type":"Place","name":"Stuttgart, Germany"},"image":{"@id":"https://subodhdahal.com/#/schema/image/1"},"knowsAbout":["Engineering leadership","Engineering management","Applied AI","LLM integration","Agentic coding workflows","Software engineering","Platform engineering","CI/CD","Automation","Self-hosting","NixOS","Photography"],"knowsLanguage":["English","German","Nepali"],"sameAs":["https://github.com/SubodhDahal","https://www.linkedin.com/in/subodhdahal","https://www.xing.com/profile/Subodh_Dahal","https://stackoverflow.com/users/1083422/sub0dh","https://instagram.com/wanderluster_subodh"],"worksFor":{"@type":"CollegeOrUniversity","name":"IU International University of Applied Sciences"}},{"@id":"https://subodhdahal.com/blog/#breadcrumb","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","name":"Home","item":"https://subodhdahal.com/","position":1},{"@type":"ListItem","name":"Blog","item":"https://subodhdahal.com/blog/","position":2}]},{"@id":"https://subodhdahal.com/#/schema/image/1","@type":"ImageObject","contentUrl":"https://subodhdahal.com/images/me.jpg","inLanguage":"en","url":"https://subodhdahal.com/images/me.jpg"}]}
```

## Sitemap

See the full [sitemap](https://subodhdahal.com/sitemap.md) for all pages.
