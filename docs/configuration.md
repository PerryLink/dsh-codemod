# dsh-codemod Configuration & CLI Reference

## Profile Patch Configuration

All keys are optional and live under `config` in your profile patch.

| Key | Default | Description |
| :--- | :--- | :--- |
| `enabled` | `true` | Register the packaged `plugin-upgrade` skill; set `false` to keep mounted without registering |
| `skillName` | `plugin-upgrade` | Subdirectory under `skillsRoot` to register and expose in the skill catalog |
| `skillsRoot` | `./skills` | Base directory containing `<skillName>/SKILL.md`; override to supply custom corridor cards |
| `userInvocable` | `true` | Allow users to invoke the skill directly by name in addition to model invocation |

## CLI Flags (`dsh-codemod` / `dsh-plugin-upgrade-scan`)

| Flag | Description |
| :--- | :--- |
| `--repo <path>` | Target plugin repository to scan (defaults to current working directory) |
| `--span legAB\|legC\|legD\|<span>` | Force a specific migration corridor instead of auto-detecting from declared `engines.dsh` / peers |
| `--json <out.json>` | Write machine-readable scan report (`repo`, `scannedAt`, `files`, `hits[]`, `bySeam`) |
| `--seams S3,C1,D1` | Restrict scanning to specific seam IDs within the resolved corridor |
| `--quiet` | Suppress human-readable stdout rendering (pair with `--json`) |
