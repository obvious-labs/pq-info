# Post-quantum readiness skills

Agent skills from [pq.info](https://pq.info), the post-quantum readiness field guide. Each folder is one skill: a `SKILL.md` with instructions and a `references/` folder with the guide content it relies on.

| Skill | Use it to |
|-------|-----------|
| `pq-inventory` | Find every use of RSA and elliptic-curve cryptography in a repository and report it as a cryptographic bill of materials |
| `pq-migrate` | Plan and make the changes, in priority order, using the checklist and per-system configurations |
| `pq-verify` | Confirm what live endpoints negotiate and catch regressions |

The usual order is inventory, then migrate, then verify.

## Install

Copy the skill folders into the skills directory your agent reads. For Claude Code that is `.claude/skills/` in a project or `~/.claude/skills/` for every project. Other agents that support the Agent Skills format take the same folders.

## Freshness

The `references/` files are a snapshot of pq.info taken when this archive was built ({{reviewed}}). Version numbers and dates in this field move quickly. When network access is available, the current text is at https://pq.info/llms.txt, with one Markdown file per page linked from it.
