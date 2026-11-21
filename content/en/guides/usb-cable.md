---
kind: docs
section: guides
title: Headset and PC over a USB cable
nav_title: USB cable
seo_title: "%family% and PC over a USB cable: Prostir"
description: "How to connect a %family% to the PC with a USB-C cable for Prostir: developer mode, adb, adb reverse and charging."
lead: A cable helps on networks that keep devices apart (hotels, offices, some mesh routers), keeps the Wi-Fi free and gives the steadiest picture. It needs developer mode on the headset and adb on the PC.
---

## Connecting {#connect}

1. Turn on developer mode: in the Meta Horizon phone app, open Devices, your headset, Headset settings, Developer mode.
2. Install adb on the PC:

   ```sh
   sudo pacman -S android-tools     # Arch
   sudo apt install adb              # Debian, Ubuntu
   sudo dnf install android-tools     # Fedora
   ```

3. Connect the headset with a USB-C cable that carries data (not a charge-only one). A USB 3 port is best; USB 2 is enough for three monitors at the normal quality.
4. Put the headset on. It asks "Allow USB debugging?": tick "Always allow from this computer" and allow.
5. Check that `adb devices` lists the headset as device. If it says unauthorized, unplug, plug in again and answer the question in the headset.

   ```sh
   adb devices
   ```

6. Start Prostir on the PC. Every few seconds it looks for headsets on USB and runs `adb reverse tcp:47830 tcp:47830` for each, so the headset reaches the PC at 127.0.0.1.
7. Open Prostir in the headset. It tries the cable before Wi-Fi, and the menu says "Connected to PC (USB)". Pairing is the same as over Wi-Fi, once per PC.

## Unplugging {#unplug}

Unplug the cable and the headset goes back to Wi-Fi by itself. `prostir --no-adb` stops the PC from touching adb.

## Battery {#battery}

A laptop port usually charges the headset slower than it drains while you work, so for long sessions charge it beforehand or use a powered hub.

A cable works with any build of Prostir, from a release or a store, as long as the headset is in developer mode.
