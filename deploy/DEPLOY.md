# RAISEE.EG deployment

Run every command on the new Raise server only. Do not run these commands on eusam.

Server: `i-002318fcbe2296f9c`, Elastic IP `13.60.131.218`.
Domain: `raise.usamif.com`.

## Order

1. `sudo bash deploy/00-inventory.sh`
2. Review ports, PM2, Nginx sites, databases, Redis and disk.
3. `sudo bash deploy/01-setup.sh`
4. Create the private MySQL database `raisee_db` and user `raisee_user` on `127.0.0.1` only.
5. `sudo bash deploy/02-env.sh`
6. Build the frontend before release:

```bash
npm --prefix frontend ci
npm --prefix frontend run build
```

7. `sudo bash deploy/03-release.sh`
8. `sudo bash deploy/04-nginx.sh`
9. Point the DNS A record to `13.60.131.218`.
10. `sudo bash deploy/05-ssl.sh`
11. `sudo bash deploy/06-backup.sh`
12. `sudo bash deploy/06-restore-test.sh /var/backups/raisee/raisee_db-YYYYMMDDHHMMSS.sql.gz`
13. `sudo bash deploy/07-verify.sh`

Every script supports `--dry-run` except the restore argument must still be supplied. Run dry-run first.

## Database

Create only the project database and user. Use an interactive MySQL prompt so the password never appears in shell history:

```bash
sudo mysql
```

At the MySQL prompt, create `raisee_db`, create `raisee_user` for `localhost` and `127.0.0.1`, grant access only to `raisee_db`, then exit. Type the password when MySQL asks. Never commit the password.

## Rollback

Find a release under `/var/www/raisee/releases`, then run:

```bash
sudo bash deploy/rollback.sh RELEASE_NAME
```

The rollback changes only the Raise current symlink and the `raisee-api` PM2 process. It does not change database data or other applications.

## Expected checks

- `03-release.sh`: `release RELEASE is healthy`
- `04-nginx.sh`: successful `nginx -t`
- `05-ssl.sh`: certificate issued for the selected domain
- `06-restore-test.sh`: `restore test passed`
- `07-verify.sh`: `verify passed`

## Safety

These scripts do not change `/var/www/html`, delete other Nginx sites, flush Redis, reset the firewall, or stop other PM2 processes. They do not run on the old server.
