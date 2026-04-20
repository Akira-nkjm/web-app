export STARSHIP_CONFIG="${STARSHIP_CONFIG:-/workspace/.devcontainer/starship.toml}"

autoload -Uz colors && colors

command -v starship >/dev/null 2>&1 && eval "$(starship init zsh)"
