# 00.2 · Basic Object-Based & Classic Docker Lifecycle Commands

As Docker grew, managing containers, images, volumes, and networks with flat standalone commands became confusing. Docker introduced an **object-based CLI hierarchy** (`docker <object> <subcommand>`, such as `docker container run`, `docker image ls`, `docker volume create`) while keeping classic short aliases (`docker ps`, `docker run`, `docker rm`, `docker rmi`) working cleanly.

```text
docker  <object>    <action>     [flags]      <target>
docker  container   run          -d --name api python:3.12-slim
```

---

## 1. Starting, Listing, Stopping & Removing Containers

| Command | Object / Classic Form | What It Does & Important Flags | When & How to Use |
|---|---|---|---|
| **Run Container** | `docker container run --name <name> <img>` | Creates **and** starts a container (auto-pulls image if missing locally!) | **Run a new container:**<br>`$ docker container run --name web-api python:3.12-slim` |
| **List Containers** | `docker ps [options]` | Shows running containers. **`-a`**: all (incl. stopped); **`-l`**: latest; **`-q`**: IDs only | **Inspect active vs exited containers:**<br>`$ docker ps -a` · `$ docker ps -lq` |
| **Stop / Multi-Stop** | `docker container stop <id_or_name>` | Gracefully sends `SIGTERM`, then `SIGKILL`. Can pass multiple names at once! | **Stop 1 or multiple containers cleanly:**<br>`$ docker stop c1 c2 c3` |
| **Start / Restart** | `docker container start <id>` / `docker restart <id>` | Re-starts an exited container keeping its filesystem/config, or restarts live errors | **Resume or recover a crashed container:**<br>`$ docker container start web-api` / `$ docker restart web-api` |
| **Kill Container** | `docker kill <id_or_name>` | Sends immediate kill signal (`SIGKILL`) when container hangs on `stop` | **Force-kill a frozen container:**<br>`$ docker kill web-api` |
| **Remove Container** | `docker rm [opts] <id_or_name>` | Deletes stopped container(s). **`-f`** force-removes running; **`-v`** deletes attached anonymous volumes; **`-l`** removes legacy link | **Clean up old stopped containers:**<br>`$ docker rm -v web-api` / `$ docker rm -f $(docker ps -aq)` |

---

## 2. Managing Local Images & System Cleanup

| Command | Syntax | What It Does | When & How to Use |
|---|---|---|---|
| **`docker pull`** | `docker pull <image[:tag]>` | Downloads image from Docker Hub (`latest` default, or pinned `:tag`) | Fetch updated base images cleanly before offline work:<br>`$ docker pull postgres:16-alpine` |
| **`docker images`** | `docker images` (`docker image ls`) | Lists all downloaded & locally built images + disk sizes | Audit local images taking up SSD space:<br>`$ docker images` |
| **`docker rmi`** | `docker rmi <image_id_or_name>` | Deletes unused image layers locally to reclaim disk space | Free disk after removing containers referencing the image:<br>`$ docker rmi web-api:old` |
| **`docker system prune`** | `docker system prune [-a] [--volumes]` | **One-command cleanup:** removes all **stopped containers**, **build cache**, **unused networks**, & **dangling (`<none>`) images** (`-a` removes all unused images!) | Weekly local workstation cleanup when builds fill disk:<br>`$ docker system prune` |
