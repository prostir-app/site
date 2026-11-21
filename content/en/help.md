---
kind: page
section: help
title: Help and common questions
nav_title: Help
seo_title: "Prostir help: connection, picture, sound"
description: "Answers to common problems: the headset does not find the PC, firewall, encoder, NVIDIA, sound and microphone, Hyprland."
lead: Problems and answers. Each has a permanent address you can share.
cap: [Prostir-4, 1440 × 2560]
answers: true
---

## Connection {#conn}

### The headset does not find the PC {#no-pc}

The PC and the headset must be on the same network, and the network must not keep devices apart (guest networks often do). A firewall can block discovery on UDP port 47831. Type the PC's IP address on the keypad in the headset, or use a cable (developer mode).

### The headset lists the PC, but connecting does nothing {#connect-nothing}

A firewall on the PC blocks TCP port 47830. Allow it; the commands are under [Firewall](/install/#firewall).

### No pairing dialog opens on the PC {#pairing}

Install zenity or kdialog, or have fuzzel, wofi or rofi. Or the other way round: press the button under the code in the headset, the PC shows the code in the tray and a notification, and you type it in the headset.

### The headset says to update the PC or the headset {#version}

The two versions are too far apart. Install the newest release on the side it names.

## Picture and sound {#picture}

### No picture, or the headset says an encoder is missing {#no-picture}

Check what GStreamer has: `gst-inspect-1.0 vah265enc vah264enc x264enc`. Install the VA plugin and driver for your system, or gst-plugins-ugly for CPU encoding.

### I have an NVIDIA card {#nvidia}

Prostir tries NVENC through GStreamer's nvcodec plugin; this is experimental and untested. If it does not work, Prostir encodes on the CPU with x264 by itself, so install gst-plugins-ugly too.

### PC sound stays on the laptop, or apps do not see the headset microphone {#sound}

Prostir switches the default output and input with pactl. Install it (libpulse on Arch, pulseaudio-utils on Debian, Ubuntu and Fedora), or pick Prostir in your sound settings by hand.

### A capture in the headset comes out black {#black-capture}

Some capture modes leave out the compositor layers Prostir draws with. Switch the capture format in the headset's camera settings.

## Installing {#setup}

### "prostir: command not found" after install.sh {#not-found}

`~/.local/bin` is not on your PATH. Run `~/.local/bin/prostir`, or add the folder to PATH in your shell profile.

### adb install fails with INSTALL_FAILED_UPDATE_INCOMPATIBLE {#adb-incompatible}

The installed app was signed with another key (for example, you built it yourself). Uninstall it first with `adb uninstall dev.prostir.client`; this removes the headset's settings and pairing.

### Hyprland: no tray icon, notifications or autostart {#hyprland}

You need a bar with a tray and a notification daemon, and autostart goes into the config. The lines are under [Hyprland](/install/#hyprland) on the install page.

## Questions {#questions}

### Is the 14 ms the whole latency? {#latency}

No. It is the time from an encoded frame to the headset display over Wi-Fi on the author's laptop. Capturing and encoding the screen come before that and add a few milliseconds.

### Where are the logs? {#logs}

Headset: `adb logcat -s prostir`. PC: run `prostir` in a terminal; `RUST_LOG=debug prostir` adds the GStreamer pipeline and encoder timings.

### Does it work on Meta Quest 2 or Pro? {#quest-2}

Prostir is made for Meta Quest 3 and 3S and tested on Meta Quest 3. Meta Quest 2 and Pro are untested; the [list of headsets](/install/#systems) shows the state of each.

### What about GNOME? {#gnome}

GNOME is planned for version 0.2.0, and X11 sessions after it. The [list of systems](/install/#systems) shows the state of each; [issue #1](https://github.com/OlexiyOdarchuk/prostir/issues/1) on GitHub follows GNOME.

If your problem is not here, [report it on GitHub](https://github.com/OlexiyOdarchuk/prostir/issues/new).
