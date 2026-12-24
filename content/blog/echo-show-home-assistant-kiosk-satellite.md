---
title: "Turning an Amazon Echo Show 5 into a Home Assistant display with LineageOS and Kiosk Satellite"
description: "I replaced Fire OS on a second-generation Echo Show 5 with a LineageOS image built for Kiosk Satellite. How the unlock and the upgrade went, what its hardware does in my office now, and what's still flaky."
image: /images/echo-show-home-assistant/echo-show-cover.jpg
alt: "Illustration of a small smart display on a desk showing a large clock and a focus timer, with dotted lines running to a lamp and a speaker"
postDate: 2026-12-24
topic: self-hosting
published: true
seo:
  title: "Echo Show 5 (2nd gen) with Home Assistant, LineageOS and Kiosk Satellite"
tags:
  - self-hosting
  - home assistant
  - smart home
---

At 07:14 this morning my office lights turned on because an Amazon Echo Show saw me walk into a dark room. Amazon wasn't involved: the Echo runs Android 11 now, and the automation runs on a small server at home.

I'd always found the Echo Show's hardware interesting. It's a small touchscreen that looks fine on a desk, and it even has a light sensor. But it only ran Amazon's software, and it felt more like a data collection device than something useful to me. So I never bought one.

Two YouTube channels changed my mind. Dammit Jeff's [video on jailbreaking the Echo Show](https://www.youtube.com/watch?v=h0-MlJ38BXw) showed that you can replace Fire OS with plain Android. The Stock Pot's [bedside clock for Home Assistant](https://www.youtube.com/watch?v=6p5wvVl957c) showed how good the result can look.

So I went looking for a used Echo Show 5 (2nd gen), an Amazon product, on eBay (the irony). Somehow, a brand-new one imported from Japan was cheaper. The only catch was the plug, so I had to buy an adapter for my German sockets. Amazon doesn't actively sell this model anymore, and I assume the leftover stock would have ended up in a landfill at some point. I like to think I rescued this one.

## My setup

- **Display:** Echo Show 5, 2nd generation (2021), model C76N8S, codename `cronos`. It has 1 GB of RAM.
- **OS:** the [Kiosk Satellite Edition](https://github.com/jxlarrea/lineageos-echo-kiosk-satellite) image 2026.12.5, based on LineageOS 18.1 (Android 11)
- **App:** [Kiosk Satellite](https://kiosksatellite.com/) 2026.12.33
- **Server:** Home Assistant 2026.12.3 in a VM on an Intel N100 box, with 2 virtual CPUs and about 4 GB of RAM

## Check the firmware before you buy an Echo Show for this

Whether the unlock works depends on the Fire OS build. [canirootit](https://canirootit.com/devices/amazon-echo-show-5-2nd-gen-2021-cronos/) lists the builds, and the [XDA thread](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-5-2nd-gen-2021-cronos.4772596/) has the current state. Check the model too, because other Echo Shows need a different unlock. Keep the Echo off Wi-Fi until it's unlocked, so it can't update itself.

**A failed unlock can brick this model permanently.** It has no boot ROM access to recover through. I was fine with that risk. If you aren't, stop here.

## Running the Echo Show 5 unlock from NixOS

The [unlocking guide](https://github.com/jxlarrea/lineageos-echo-kiosk-satellite/blob/main/docs/unlocking.md#echo-show-5-2nd-gen) has the steps for amonet, the unlock tool. On NixOS, its `fastbrick.sh` script needs two workarounds:

- There's no `/bin/bash`, so run it with `bash fastbrick.sh`. My shell history from that day is full of `vi fastbrick.sh` because I edited the script instead.
- The bundled `fastboot` doesn't run without [nix-ld](https://github.com/nix-community/nix-ld). You can also point the `FASTBOOT` line in the script to the version from `android-tools` in nixpkgs.

I then installed [R0rt1z2's LineageOS build](https://xdaforums.com/t/rom-unofficial-11-cronos-lineageos-18-1-for-the-amazon-echo-show-5-2021.4772598/) with [View Assist](https://github.com/dinki/View-Assist) on top. It worked, but left the Echo with only about 150 MB of free memory.

## Moving to the Kiosk Satellite image

Kiosk Satellite is an Android app that turns a device into a Home Assistant display with a wake word. I'd already switched to it from View Assist when I found that its developer also publishes a stripped-down OS image for this exact Echo.

The [image's guide](https://github.com/jxlarrea/lineageos-echo-kiosk-satellite/blob/main/docs/echo-show-5.md) covers the installation. If you unlocked your Echo a while ago, check your amonet version first. The image needs amonet 2 and I had 1.1.4, so I had to rewrite the bootloader again, with the same brick risk as the first time.

Afterwards Home Assistant refused to talk to the Echo, because the new image reports a different MAC address. You can migrate the old entry to the new device under *Settings > System > Repairs*. All my entities came back under their old names.

Free memory went from a daily average of 205 to 244 MB in the five days before the switch to 323 and 330 MB in the two full days after it. Part of that comes from removing the old View Assist app the same evening.

## How I use the Echo Show in my office

<figure class="image">
  <img src="/images/echo-show-home-assistant/echo-show-signal-flow.svg" alt="Diagram. The Echo Show 5 runs Kiosk Satellite and sends voice and sensor readings to Home Assistant over ESPHome. Home Assistant uses Whisper for speech to text and Piper for speech. Music Assistant streams from a Jellyfin library to a NixOS PC, which plays it on an Edifier Bluetooth speaker. Immich sends photos to the Echo, and Home Assistant switches the office lights." />
  <figcaption>What talks to what. Everything in the dashed box runs on my own hardware.</figcaption>
</figure>

The home page has a large clock with the weather, and graphs of the temperature and humidity in the room. Small badges appear only when something needs attention, like bin day tomorrow or a low phone battery. Other pages hold my calendar and shopping list, and a new one controls the music. After a minute without a touch, the screen switches to a slideshow from my Immich library, and at 23:00 it goes black until 06:30.

<figure class="image">
  <img src="/images/echo-show-home-assistant/echo-show-dashboard.jpg" width="960" alt="Screenshot of the Echo Show dashboard. A large clock reads 11:56 above the date, with a badge below it saying 3 devices are not responding. Under that is rainy weather at 9°C, and graphs along the bottom show a temperature of 20.6°C and a humidity of 46.3%. A bar on the right has six page icons, with a separate light button below them." />
  <figcaption>The home page on the Echo, with a badge for devices that need a look</figcaption>
</figure>

I started with [The Stock Pot's dashboard](https://github.com/TheStockPot/bedside-clock), a Home Assistant web page. Today I had Claude Code rebuild it as one of Kiosk Satellite's [native dashboards](https://kiosksatellite.com/docs/native-dashboards/), which don't need a browser. They're supposed to use less RAM, but I can't confirm that for a few days.

### A focus timer I can see

I start a 25 or 50 minute session from the office dashboard on my computer, and the Echo opens a full-screen countdown. I can pause or cancel it from either side. When it ends, the Echo rings for up to a minute.

This is my favorite use of the thing. A timer in a browser tab disappears behind the work it's supposed to be timing.

### Lights that react to motion and daylight

The camera detects motion on the device itself. The automation only gets "motion" or "no motion". If there's motion between 07:00 and 21:55 and the light sensor reads below 10, Home Assistant turns on the office lights.

The automation also needs this condition. Without it, walking out after switching the lights off turns them back on:

```yaml
- condition: state
  entity_id: light.office_lights
  state: "off"
  for: "00:05:00"
```

I left out an automatic "off" on purpose. The camera can't see somebody sitting still, and I spend most of my day sitting still.

I also tried letting motion wake the screen, and turned it off within minutes. The Echo is right in front of me, so every small movement closed the photos.

### A morning briefing

The same motion sensor now starts a spoken briefing, once a day, at the first motion after 08:00. If I'm not in by 11:00, it skips the day. It reads out the weather and my calendar, and reminds me when the bin has to go out.

### A camera I can check from the dashboard

Kiosk Satellite can also stream the camera over RTSP, behind its own password. I added it to Home Assistant as a Generic Camera, and a tile on my office dashboard opens the live video when I tap it. In an 18-second test, streaming took about 20 MB of memory on the Echo.

Use a tile card for this. A picture card without a still image URL takes its thumbnail from the stream, which can keep the camera running while the dashboard is open.

### A warning before everything switches off

At 22:00 Home Assistant turns off the lights and the power strip in my office. That's great for my sleep and terrible if I'm in the middle of something. Now a card appears on the Echo at 21:55 with a chime, and tapping it should skip the shutdown for the night.

I say "should" because the card has shown up three evenings in a row and I haven't tapped it once. The shutdown may be better at knowing when I'm done than I am.

### Music on the good speaker

The Echo's speaker is fine for a voice, but my PC plays through a much better Edifier Bluetooth speaker. The PC runs a small [Sendspin](https://www.sendspin-audio.com/) player as a systemd service, so Music Assistant sees it as a speaker called "Edifier". I ask the Echo for a song, the Edifier plays it, and the Echo shows the cover and the controls.

The PC has to be on for this. In my office it usually is.

## Getting "Hey Jarvis" to work took the longest

I expected the bootloader to be the hard part. Voice control took far longer.

**The wake word missed me.** With Kiosk Satellite's default engine, vsWakeWord, the Echo heard two out of five attempts, even with the sensitivity turned up. Switching to microWakeWord got four out of five at the normal setting. That's a small sample, and that same evening it ignored me about five times in a row. It came back after the Echo's ESPHome connection reloaded, and I still don't know if that was the cause.

**Speech-to-Phrase was too limited.** It only understands a fixed set of sentences, so asking for any song was out. I replaced it with Whisper, which took between 0.9 and 1.9 seconds per phrase in a quick test with four synthetic voice clips on the N100. It also takes around 1 GB of RAM, a lot for a VM with 4 GB.

**The Echo turned itself off.** Home Assistant exposes the Echo's screen as a light. It's in the office, so "turn off the office lamp" switched off the lamps and the Echo's screen with them. Go to *Settings > Voice assistants > Expose* and remove the screen there.

**"Done" meant "I found nothing".** When I asked for "The Number of the Beast by Iron Maiden", the Music Assistant blueprint searched for a song with that entire name. It failed, and the voice cheerfully said "Done". Splitting the trigger in two fixed it:

```yaml
track_trigger:
  - "(shuffle|play|listen to) [the ](track|song) {media_name} by {artist}"
  - "(shuffle|play|listen to) [the ](track|song) {media_name}"
```

I have to say the word "song" for this to match, and it can still split a title like "Stand by Me" in the wrong place.

## Trade-offs

**Removing Amazon doesn't make it private by default.** Speech recognition and the automations run at home, and so does the photo library. But Kiosk Satellite has its own anonymous analytics, which [you can turn off](https://kiosksatellite.com/docs/analytics/). The image also leaves [`adb` open on the network](https://github.com/jxlarrea/lineageos-echo-kiosk-satellite/blob/main/docs/echo-show-5.md). A new computer needs approval on the screen first, but I'd still close it when you're done. The camera stream needs a password but isn't encrypted, so I keep it inside my home network.

**You're trusting a few volunteers.** The unlock, the LineageOS port and the image come from a few people. The Echo stores a Home Assistant token, so I treat it as a device that could leak one. A token from a user without admin rights limits the damage.

**It's a hobby.** I spent the better part of three evenings on wake words, dashboards and YAML. If you want a smart display that works out of the box, this isn't it.

## Conclusion

I never wanted what Amazon was selling, but I did want the hardware. With its own OS and a connection to Home Assistant, the Echo Show is now the clock and focus timer on my desk, and I decide what it listens for.

Next, I need to bring my office plant's moisture sensor back online. I set the Echo up to announce that the plant "needs watering, or else it will be sad", and so far it hasn't had the chance.

If you want to try this, start with [Derek Seaman's jailbreak guide](https://www.derekseaman.com/2025/11/home-assistant-hacking-your-echo-show-5-and-8.html).
