# نشر RAISEE

الطريقة المعتمدة أمر واحد، بمستخدم السيرفر العادي ومن غير `sudo`:

```bash
cd ~/raisee-deploy && git pull
cd deploy && ./deploy.sh --check   # قراءة فقط
./deploy.sh                        # النشر، وبيسألك قبل ما يحوّل الدومين
```

- لو وقف في أي خطوة: صلّح السبب وشغّل نفس الأمر تاني. الخطوات اللي خلصت بتتساب.
- تحديث الموقع بعد كده: نفس الأمرين.
- رجوع لإصدار سابق: `./rollback.sh`
- رجوع لموقع RAISE القديم: `./04-nginx.sh --restore-old`

باقي الملف تفاصيل كل سكربت لوحده.

---

# RAISEE.EG deploy guide (shared server)

Scope: this guide installs RAISEE next to other projects on one Ubuntu server. Every script works only on:

- Linux user `raisee`, folder `/var/www/raisee`, port `3210`
- PM2 app `raisee-api` (run by user `raisee`, its own PM2 home)
- nginx site file `raisee` (one file in `sites-available`, one link in `sites-enabled`)
- MariaDB database `raisee` and MariaDB user `raisee`
- Redis database number you choose in step 2, key prefix `raisee:`

The scripts never touch other nginx sites, other PM2 apps, other databases, other Redis databases, other folders under `/var/www`, firewall rules, or system package upgrades. Nothing here is run by the assistant. The owner or the server operator runs each block and pastes the output back.

Name `RAISEE.EG`, prices from the migration, ticket sales closed, dates "announced soon": these are the defaults and need no decision.

## Rules for every script

- `--dry-run` shows what would run and changes nothing (read-only checks still run).
- Run it twice and it is safe: finished work is skipped.
- Secrets are asked at a hidden prompt. They are never printed and never typed on a command line.
- Each script prints a last line (`SETUP OK`, `ENV OK`, `RELEASE OK`, ...). If you do not see it, stop and send the output.

## Before you start (owner inputs)

1. The new server name and public IP (Elastic IP) and that you can open an SSH session as a sudo user.
2. Final domain (default `raise.usamif.com`) and, optionally, a temporary test domain such as `new.raise.usamif.com` with an A record to the server IP.
3. The Git repository URL and the branch or tag to deploy (default `main`; `deps/security-refresh` until it is merged). For a private repository the server needs read access (a read-only deploy key set up by the owner). Do not put a password in the URL.
4. First admin e-mail and a password of 12 or more characters.
5. SMTP details (optional now), Stripe keys (optional now, sales stay closed), a Redis database number that no other project uses.
6. Node.js 18 or newer must already be installed on the server. The scripts stop if it is not.

Get the scripts onto the server (name the server first, then run):

```bash
hostname   # must print the NEW server name
git clone <REPO_URL> ~/raisee-deploy   # <REPO_URL> is the repository address from item 3
cd ~/raisee-deploy/deploy
git checkout <BRANCH>   # the branch from item 3
ls -1 *.sh
```

Expected: `hostname` prints the new server; `ls` lists `00-inventory.sh` to `07-verify.sh`, `06-restore-test.sh`, `lib.sh` and `rollback.sh`.

## Step 0. Inventory (read-only)

```bash
./00-inventory.sh --label before
```

Expected: sections `##SECTION ports-others`, `nginx-others`, `http-others`, `pm2-others`, `databases-others`, `redis-databases-others`, `services-others`, `raisee-footprint`, and the last line `Inventory saved: /home/<you>/raisee-inventory/inventory-before-<time>.txt`.

Read `raisee-footprint`. A fresh server shows `user_exists=no`, `dir_exists=no`, `port_3210_listening=no`, `nginx_site_exists=no`. Anything `yes` means something already uses these names: stop and send the file to the owner.

Also check that no other nginx site already answers for the final domain (`nginx-server-names-others`). If one does, stop.

Undo: none (read-only).

## Step 1. Setup

```bash
./01-setup.sh --dry-run
./01-setup.sh
```

Prompts: final domain, test domain (or `none`), repository URL, default branch.

Expected: `step 1/7` to `step 7/7`, then `SETUP OK`. With `--dry-run` every change appears as `DRY-RUN would run: ...`. A second run prints `already set up ... Nothing to do.`

It stops (and changes nothing) if port 3210, `/var/www/raisee`, user `raisee`, the nginx site or the database `raisee` already exist without the marker file.

Undo step 01 (only if nothing was deployed yet and the owner agrees). Run each line by itself:

```bash
sudo mysql -e "DROP DATABASE IF EXISTS raisee"
sudo mysql -e "DROP USER IF EXISTS 'raisee'@'localhost'"
sudo mysql -e "DROP USER IF EXISTS 'raisee'@'127.0.0.1'"
sudo userdel raisee
```

The folder `/var/www/raisee` is left in place on purpose. Move it aside with `sudo mv /var/www/raisee /var/www/raisee.old-<date>` after reading what is in it.

## Step 2. Environment file

```bash
./02-env.sh --dry-run
./02-env.sh
```

Prompts: first admin e-mail, admin password (hidden), SMTP (Enter to skip), Stripe (Enter to skip), Redis database number, Redis password (Enter to skip).

Expected: `ENV OK` and a line of key NAMES (no values). The file is `/var/www/raisee/shared/.env`, mode 600, owner `raisee`. JWT secrets are generated, and the database password comes from `shared/db.cnf`.

It stops if the chosen Redis database already has keys. A second run keeps the file and only lists missing key names.

To add SMTP or Stripe later: `sudo -u raisee nano /var/www/raisee/shared/.env`, then `sudo -u raisee pm2 reload raisee-api --update-env`.

Undo: `sudo mv /var/www/raisee/shared/.env /var/www/raisee/shared/.env.old-<date>` (the file is the only thing this step wrote).

## Step 3. First release

```bash
./03-release.sh --dry-run
./03-release.sh --ref <BRANCH>
```

What it does, in order: backup, fetch, unpack to `/var/www/raisee/releases/<time>-<sha7>`, `npm ci` (backend, frontend), frontend build, database migrate, first-time admin seed plus disabling of the old published demo accounts, switch `current`, `pm2 startOrReload raisee-api`, health check. The frontend is built before the migration so a failed build never touches the database.

Expected: `step 1/9` to `step 9/9`, `db:migrate:status` showing every migration `up` (including `20261224000001-applications-and-relaunch-content`), and `RELEASE OK /var/www/raisee/releases/... <sha>`. A second run with the same commit prints `already deployed`.

If the health check fails the script puts the previous release back by itself, or stops `raisee-api` on a first release, and exits with an error. Nothing else is touched. Read `/var/www/raisee/logs/api-err.log`.

Important: a failed release does not undo database migrations. They are additive. The pre-release backup is in `/var/www/raisee/backups`.

First release also installs the boot unit `pm2-raisee` and the daily backup cron (`/etc/cron.d/raisee-backup`).

## Step 4. nginx

For the temporary domain trial first:

```bash
./04-nginx.sh --dry-run --domains test
./04-nginx.sh --domains test
```

Expected: `NGINX OK` and `nginx: configuration file /etc/nginx/nginx.conf test is successful`. If `nginx -t` fails the script restores the previous state and reloads nothing.

The page is then reachable at `http://<test domain>/` and `http://<test domain>/health`.

Undo step 04 (removes only the raisee site). Run each line by itself:

```bash
sudo rm -f /etc/nginx/sites-enabled/raisee
sudo rm -f /etc/nginx/sites-available/raisee
sudo nginx -t
sudo systemctl reload nginx
```

Run `sudo nginx -t` and continue only if it prints `test is successful`.

## Step 5. HTTPS

```bash
./05-ssl.sh --dry-run --domains test
./05-ssl.sh --domains test
```

Prompts: public IP of this server, certificate e-mail. It checks first that the domain's DNS points at that IP. If not, it stops and shows what DNS returns.

Expected: `certificate present: <name>` and `SSL OK`. A second run prints `certificate present ... (skipped, already issued)`.

Undo step 05: `sudo certbot delete --cert-name <test domain>` then remove the HTTPS block by running Undo step 04 and re-running `./04-nginx.sh --domains test`.

## Step 6. Backups and restore test

The daily backup was installed in step 3. Run one now and prove it restores:

```bash
./06-backup.sh --tag first
./06-restore-test.sh
```

Expected: `BACKUP OK /var/www/raisee/backups/raisee-db-first-<time>.sql.gz <bytes>` and `RESTORE TEST OK tables_in_backup=<n> tables_live=<n>`. The test uses a scratch database `raisee_restore_test` and removes it. 14 days of `raisee-db-*` and `raisee-config-*` files are kept. If the test is interrupted and the scratch database remains: `sudo mysql -e "DROP DATABASE IF EXISTS raisee_restore_test"`.

## Step 7. Verify

```bash
./07-verify.sh --domain test
```

Expected: only `PASS` lines (and possibly one `WARN` about port 3210 listening on all interfaces: keep it closed in the AWS security group) and `VERIFY OK: <n> passed`. It checks health, pages, hidden API docs, protected admin list, ticket sales closed, one test application (organisation `DEPLOY-CHECK`; hide it in the admin dashboard, the script never deletes it), and compares every other site, nginx file, PM2 app, database and Redis database with the step 0 inventory. `services-others` can differ only because step 1 installed nginx, MariaDB or Redis on a fresh server; any other `FAIL changed since before` line means stop and report.

## Step 8. Final domain (DNS last)

Do this only after step 7 passes on the test domain.

1. If the final domain does not yet point to this server, note the current value, then change the A record at the DNS provider to the server IP. Current value check: `getent ahostsv4 raise.usamif.com`. Keep the old value written down: it is the DNS rollback.
2. Install the final name and its certificate, then verify:

```bash
./04-nginx.sh --domains final
./05-ssl.sh --domains final
./07-verify.sh --domain final
```

Expected: `NGINX OK`, `SSL OK`, `VERIFY OK`. If the file already has certbot changes, step 04 asks before rewriting it.

Rollback of step 8: put the old A record value back at the DNS provider. The server side can stay; or run `./04-nginx.sh --domains test` to serve only the test name.

## Rollback of a release

List releases (the current one has `*`):

```bash
./rollback.sh --list
```

Go back one release, or to a named one (the database is not touched):

```bash
./rollback.sh --dry-run
./rollback.sh
./rollback.sh --to <release-name-or-sha-prefix>
```

Expected: `ROLLBACK OK /var/www/raisee/releases/...`. If the target is not healthy, the script switches back to the release that was current. Releases are never deleted by any script; remove old ones by hand only after the owner agrees (each holds about 0.5 GB of `node_modules`).

If data must be restored (owner decision only), stop the app with `sudo -u raisee pm2 stop raisee-api`, take a fresh `./06-backup.sh --tag before-restore`, restore the chosen dump into `raisee` with `gzip -dc <file> | sudo mysql raisee` (this overwrites current tables, so confirm first), then start with `sudo -u raisee pm2 start raisee-api`.

## Remove the daily backup job

`sudo rm -f /etc/cron.d/raisee-backup`

## Old server data (not part of these scripts)

The old RAISE site on server `eusam` used PostgreSQL; the new site starts with an empty MariaDB database. If the old PostgreSQL database holds real users, orders or companies, a separate tested migration script is needed (take `pg_dump -Fc` first, compare counts before and after). Do not stop or delete anything on the old server until the owner has the counts. See `OLD-SERVER-REPORT.md`.

## Validation status of these scripts

- `bash -n` passes on all scripts.
- `shellcheck -x -S style` (v0.11.0) reports no findings on all scripts.
- Dry-runs were executed on a non-Ubuntu build host (no changes made).
- NOT done: a run in a clean Ubuntu container or on the real server (no container runtime on the build host, and no server access by design). The first real run must therefore be done with `--dry-run` first, then step by step, pasting each output back.
