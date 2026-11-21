---
kind: home
title: Extra monitors for your PC, around you in a VR headset
seo_title: "Prostir: virtual monitors for %os% in a VR headset"
description: "A free, open-source app: up to six virtual monitors for %desktops% around you in a %headsets%. An Immersed alternative for %os%."
menu_image: en
hero:
  heading: Extra monitors for your PC, around you in a VR headset
  lead: "Real monitors for your computer, not pictures of windows: windows move onto them, and the mouse crosses from one screen to the next where they meet."
  facts: Free, open source (GPL-3.0), no account. Latest version 0.1.1.
  install: Install Prostir
  second: What Prostir does
  sides: "Two more monitors stand at the sides, Video and Desktops: drag empty space to look around."
monitors:
  video:
    title: Video from the headset
    short: Video
    play: Play the video, 20 s
    note: "No sound. Recorded in the headset: the menu, hands over the keyboard, KDE monitors."
  arrangement:
    title: Monitors around you
    short: Monitors
    alt: "In the headset on Hyprland: an arc of three monitors under an aurora sky, a system monitor on the left, code on a portrait monitor in the middle, the Prostir site on the right"
    note: Up to six, 1080p, 1440p, 4K, ultrawide or portrait. Let one go next to another and it sticks edge to edge.
  install:
    title: Install
    short: Install
    more: All steps, headset and firewall
  menu:
    title: The menu in the headset
    short: Menu
    alt: "The menu in the headset, Monitors tab: the monitor map, the laptop screen, Line up, profiles, layout, curve, follow my head, stick together and the cinema screen"
    note: Monitors, profiles, cinema, sound and microphone right in the headset, with hands or controllers.
  desktop:
    title: Your desktop
    short: Desktops
    text:
      - Prostir creates the monitors in the system itself, so all your programs work with them.
      - "Connection: Wi-Fi or a USB cable."
    link: Supported systems and headsets
features:
  title: What Prostir does
  intro: Everything below works in version 0.1 today. The "0.2.0" tag means the next version.
  items:
    - icon: monitor
      title: Real desktop monitors
      text: "The system sees them as ordinary screens: windows, the panel and workspaces move onto them."
    - icon: arc
      title: Up to six monitors in space
      text: Around you, on a wall or overhead, flat or curved. A magnet joins their edges, one button takes out crooked ones.
    - icon: laptop
      title: The laptop screen alongside
      text: It is part of the arrangement, and the mouse crosses onto the monitors where you see them meet.
    - icon: cinema
      title: Profiles and cinema
      text: Work, Cinema (one 4K screen, big and far away) and Lying down (two monitors overhead), switched with one press.
    - icon: sound
      title: Sound and microphone
      text: PC sound plays in the headset and can come from the side of the monitor whose window plays it. The headset microphone becomes the PC microphone only while you switch it on.
    - icon: hand
      title: Hands, a palm menu and the keyboard
      text: A pinch clicks, a menu opens on your palm, and a passthrough rectangle shows your real keyboard.
    - icon: wifi
      title: Wi-Fi or a cable, encrypted
      text: "The headset finds the PC by itself. No account and no cloud: the PC and the headset pair once with a code."
    - icon: pcs
      title: Several PCs and several headsets
      text: Monitors of two PCs in one headset; a second headset on the same PC as a viewer.
      version: 0.2.0
    - icon: room
      title: Your own themes
      text: Hands from Blender, 360° panoramas and .glb rooms around the monitors.
      version: 0.2.0
  photo_alt: "In the headset: three virtual monitors around the user, KDE display settings on the right listing three Prostir outputs, the laptop screen below the main monitor"
  caption: A real capture from the headset on KDE Plasma. Written in Rust; the video goes straight into the headset's compositor layers, so text stays sharp.
who:
  title: Who Prostir is for
  intro: For people who work at a computer and want more screens where there is no room for them.
  items:
    - title: Virtual monitors for a Linux laptop
      text: Three big monitors on the sofa, on a train or in a hotel, without carrying them around. That is how Prostir started.
    - title: A small desk, more screens
      text: The monitors take the space around you, not the desk. Arrange them the way that suits you and save it as a profile.
    - title: Your VR headset as a monitor for your PC
      text: If you already own a headset, it becomes a set of monitors for your computer.
      link:
        label: Which headsets are supported
        path: /install/#systems
    - title: Private when people are around
      text: What is on the virtual monitors only you see, in the headset.
    - title: An open-source Immersed alternative for Linux
      text: Free, under GPL-3.0, no account, with new monitors where others only show the screens you already have.
install_entry:
  title: Install
  text: A package for your system, then the app onto the headset with adb.
  systems_label: Systems
  go: Open the install guide
help_entry:
  title: Help
  text: The most common problems, with answers.
  questions:
    - label: The headset does not find the PC
      path: /help/#no-pc
    - label: The headset lists the PC, but connecting does nothing
      path: /help/#connect-nothing
    - label: No picture, or the headset says an encoder is missing
      path: /help/#no-picture
  go: All problems and questions
guides_entry:
  title: Guides and API
  text: USB cable, firewall, the command line, the local API and MCP.
  cards:
    - icon: cable
      title: USB cable
      text: Connect the headset with a USB-C cable when Wi-Fi does not suit.
      path: /guides/usb-cable/
    - icon: opensource
      title: Local API
      text: prostir ctl, D-Bus and hot keys.
      path: /local-api/
    - icon: arc
      title: MCP
      text: An AI agent adds and arranges monitors.
      path: /local-api/#mcp
better:
  title: How Prostir compares to paid apps
  items:
    - New monitors on Linux desktops where Immersed only shows the existing screens; Virtual Desktop does not support Linux.
    - The headset microphone works as the PC microphone; Immersed has no such thing.
    - Free, no account, open source. Immersed has a paid tier and an account; Virtual Desktop is paid.
  fair: "To be fair: some systems and the Meta Horizon Store are theirs for now, not Prostir's. The details are in the comparison."
  go: Comparison with Immersed, Virtual Desktop, Meta and WayVR
privacy:
  title: Privacy
  text: Picture, sound and microphone go only between your headset and your PC, encrypted. There is no account. The user counter runs only if you answered Yes in the settings window, and it sends only the date.
  link: Privacy policy
plans:
  title: What is next
  intro: "No dates: an item leaves this list when it ships."
---
