---
kind: page
section: install
title: Install on the PC and the headset
nav_title: Install
seo_title: Install Prostir on %os% and %family%
description: "Install Prostir on Arch, Fedora, openSUSE, Debian, Ubuntu or Nix, then the app on the headset with adb. Supported systems and headsets, firewall, USB cable."
lead: A package installs Prostir on the PC with everything it needs and updates with the system. Then the app goes onto the headset.
cap: [Prostir-2, 2560 × 1440]
---

## Systems and headsets {#systems}

<SupportTable />

<Note>Encoding on the graphics card: Intel is tested, AMD should work, NVIDIA is experimental. Without it, Prostir encodes on the CPU.</Note>

## On the PC {#pc}

<InstallTabs />

## On the headset {#headset}

For a Meta Quest:

1. Turn on developer mode: the Meta Horizon phone app, Devices, your headset, Headset settings, Developer mode.
2. Connect the headset to the PC with a USB-C cable that carries data, and allow USB debugging in the headset.
3. Install the APK from the release:

   ```sh
   adb install prostir-*.apk
   ```

Prostir is not in the Meta Horizon Store yet.

## First start {#first-start}

1. Start Prostir on the PC from the application menu. Its icon appears in the tray.
2. On the headset, open Prostir from Library, Unknown sources.
3. The headset finds the PC over the cable or on the network. If there are several, pick yours.
4. The first time, press Pair in the headset and type the 6-digit code into the small window on the PC.
5. A 2560 × 1440 monitor appears in front of you. Add more in the menu's Monitors tab.

## Wi-Fi or a cable {#connection}

Wi-Fi works for everyone: the PC and the headset only need to be on the same network, and it must let devices talk to each other. A cable helps on hotel and office networks, keeps the Wi-Fi free and gives the steadiest picture. It needs developer mode and adb on the PC; the [USB cable guide](/guides/usb-cable/) has the steps.

## Firewall {#firewall}

If a firewall runs on the PC, open port 47830 TCP (the connection) and 47831 UDP (finding the PC):

```sh
sudo ufw allow 47830/tcp && sudo ufw allow 47831/udp
# firewalld (Fedora, openSUSE):
sudo firewall-cmd --add-port=47830/tcp --add-port=47831/udp --permanent && sudo firewall-cmd --reload
```

## Hyprland {#hyprland}

Prostir's menu lives in the tray, so you need a bar with a tray (Waybar with the tray module) and a notification daemon (mako, dunst or swaync). For autostart, add a line to hyprland.conf:

```text
exec-once = prostir serve
```
