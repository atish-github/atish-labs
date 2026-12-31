# Put the site online

One small AWS server runs everything. Allow about two hours the first time.

## 1. AWS account

1. Open an account at <https://aws.amazon.com> and turn on two-factor login for it.
2. The same day, create a budget alert: **Billing > Budgets > Create budget**, for example $10 a month.
3. If you chose the free plan, upgrade to the paid plan before month 6, or the site stops.

## 2. Server

In **EC2 > Launch instance** choose:

- **Image:** the latest Ubuntu LTS, 64-bit (Arm)
- **Type:** `t4g.small`
- **Key pair:** create one and keep the file safe
- **Firewall:** allow SSH (22), HTTP (80) and HTTPS (443)
- **Disk:** 30 GB, gp3

Then create an **Elastic IP** and attach it, so the address survives a restart.

## 3. Domain

Buy a domain and add an `A` record that points to the Elastic IP. Wait until this prints the address:

```bash
dig +short example.com
```

## 4. Prepare the server

Connect with `ssh -i your-key.pem ubuntu@example.com`, then:

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
mkdir -p ~/atish-labs
```

Log out and in again. Copy the settings file from your computer:

```bash
scp -i your-key.pem deploy/.env.example ubuntu@example.com:atish-labs/.env
```

On the server, run `chmod 600 ~/atish-labs/.env`, then edit the file:

| Setting | Value |
| --- | --- |
| `POSTGRES_PASSWORD`, `ADMIN_PASSWORD` | New random values, not the ones from your computer |
| `JWT_SECRET` | Output of `openssl rand -base64 32` |
| `SITE_ADDRESS` | Your domain, for example `example.com` |
| `HTTP_PORT`, `HTTPS_PORT` | `80` and `443` |

## 5. Let GitHub deploy

Create a key used only for deployment, and allow it on the server:

```bash
ssh-keygen -t ed25519 -N "" -C deploy -f deploy_key
ssh-copy-id -f -i deploy_key.pub -o IdentityFile=your-key.pem ubuntu@example.com
```

In the repository, open **Settings > Secrets and variables > Actions**:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `DEPLOY_SSH_KEY` | Contents of `deploy_key` |
| Secret | `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan example.com` |
| Variable | `DEPLOY_HOST` | `example.com` |
| Variable | `DEPLOY_USER` | `ubuntu` |
| Variable | `DEPLOY_ENABLED` | `true` |

Delete `deploy_key` from your computer afterwards.

After the first build on `main`, open your GitHub profile's **Packages** and make `atish-labs-api` and
`atish-labs-web` public, so the server can download them. Then run the `deploy` job again.

From now on, every merge into `main` is tested, built and deployed.

## 6. First login

Open `https://example.com/admin` and log in. Then remove `ADMIN_PASSWORD` from the server's `.env`;
it is only needed while there are no users.

## 7. Backups

On the server, run `crontab -e` and add:

```text
15 2 * * * $HOME/atish-labs/backup.sh >> $HOME/atish-labs/backup.log 2>&1
```

These copies are on the same disk as the database. To survive losing the server as well, create a
private S3 bucket, give the instance an IAM role that may only `s3:PutObject` into it, install the AWS CLI,
and put `BACKUP_BUCKET=your-bucket` before the command in the cron line.

To restore a backup, on the server in `~/atish-labs`:

```bash
docker compose -f compose.yaml exec -T db sh -c 'pg_restore --clean --if-exists --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < backups/FILE.dump
```

## Go back to an older version

On the server, with the commit id of a version that worked:

```bash
~/atish-labs/up.sh COMMIT_ID
```

This changes the program, not the database.
