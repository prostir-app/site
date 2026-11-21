---
kind: docs
section: dev
title: Локальний API
seo_title: "Локальний API Prostir: prostir ctl, D-Bus і MCP"
description: "Керуйте віртуальними моніторами Prostir зі скриптів і гарячих клавіш: prostir ctl, D-Bus на шині сеансу, MCP для агентів ШІ."
lead: "Програми того самого користувача на ПК керують Prostir через цей API: prostir ctl у терміналі чи гарячих клавішах, скрипти, вікно налаштувань і агент ШІ через MCP."
---

## prostir ctl {#ctl}

Запитує запущений Prostir з термінала, скрипта чи гарячої клавіші (Комбінації клавіш у KDE, bind у Hyprland). `prostir ctl help` показує всі команди; з `--json` кожна друкує JSON.

```sh
prostir ctl recenter
prostir ctl profile 1
prostir ctl monitor add 2560x1440@125%
prostir ctl status --json
prostir ctl watch
```

## Коди виходу {#exit-codes}

| Код | Значення |
|-----|----------|
| `0` | виконано |
| `1` | не вдалося |
| `2` | Prostir не запущено або немає шолома |
| `3` | немає відповіді вчасно |
| `64` | хибні аргументи |

## Шина сеансу (D-Bus) {#dbus}

| Що | Значення |
|---|---|
| Назва | `io.github.OlexiyOdarchuk.Prostir` |
| Об’єкт | `/io/github/OlexiyOdarchuk/Prostir` |
| Інтерфейс | `io.github.OlexiyOdarchuk.Prostir1` |

Те саме доступне на шині сеансу. Туди дістаються лише програми вашого користувача, і це все правило доступу. Команда для шолома може тривати до 30 с, тож дайте busctl і gdbus `--timeout=35`:

```sh
busctl --user --timeout=35 call io.github.OlexiyOdarchuk.Prostir \
    /io/github/OlexiyOdarchuk/Prostir io.github.OlexiyOdarchuk.Prostir1 Recenter
```

## MCP для агентів ШІ {#mcp}

`prostir mcp` дає агенту ШІ те саме через Model Context Protocol: додати монітори, розставити їх, дочекатися, поки запрацюють, і подивитися на картинку одного з них. Для Claude Code:

```sh
claude mcp add prostir -- prostir mcp
```

Повний опис методів, сигналів, помилок і JSON стану буде на цій сторінці; поки він у [LOCAL-API.md](https://github.com/OlexiyOdarchuk/prostir/blob/main/LOCAL-API.md) у репозиторії.
