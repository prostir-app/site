---
kind: docs
section: dev
title: Local API
seo_title: "Prostir local API: prostir ctl, D-Bus and MCP"
description: "Control Prostir's virtual monitors from scripts and hot keys: prostir ctl, D-Bus on the session bus, MCP for AI agents."
lead: "Programs of the same user on the PC control Prostir through this API: prostir ctl in a terminal or hot keys, scripts, the settings window, and an AI agent through MCP."
---

## prostir ctl {#ctl}

Asks the running Prostir from a terminal, a script or a hot key (KDE Shortcuts, Hyprland bind). `prostir ctl help` lists every command; with `--json` each prints JSON.

```sh
prostir ctl recenter
prostir ctl profile 1
prostir ctl monitor add 2560x1440@125%
prostir ctl status --json
prostir ctl watch
```

## Exit codes {#exit-codes}

| Code | Meaning |
|------|---------|
| `0` | done |
| `1` | failed |
| `2` | Prostir not running or no headset |
| `3` | no answer in time |
| `64` | wrong arguments |

## Session bus (D-Bus) {#dbus}

| What | Value |
|---|---|
| Name | `io.github.OlexiyOdarchuk.Prostir` |
| Object | `/io/github/OlexiyOdarchuk/Prostir` |
| Interface | `io.github.OlexiyOdarchuk.Prostir1` |

The same is on the session bus. Only programs of your own user reach it, which is the whole access rule. A command for the headset may take up to 30 s, so give busctl and gdbus `--timeout=35`:

```sh
busctl --user --timeout=35 call io.github.OlexiyOdarchuk.Prostir \
    /io/github/OlexiyOdarchuk/Prostir io.github.OlexiyOdarchuk.Prostir1 Recenter
```

## MCP for AI agents {#mcp}

`prostir mcp` gives an AI agent the same over the Model Context Protocol: add monitors, arrange them, wait for them to run and look at a picture of one. For Claude Code:

```sh
claude mcp add prostir -- prostir mcp
```

The full list of methods, signals, errors and the state JSON will be on this page; for now it is in [LOCAL-API.md](https://github.com/OlexiyOdarchuk/prostir/blob/main/LOCAL-API.md) in the repository.
