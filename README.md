# Kamatera On/Off Railway Cron Jobs

Short-lived Railway cron worker for powering a Kamatera Windows 11 instance on and off to reduce hourly spend.

## What It Calls

Kamatera API:

```http
PUT https://console.kamatera.com/service/server/{serverId}/power
AuthClientId: <client id>
AuthSecret: <secret>
Content-Type: application/json

{"power":"on"}
```

Use `{"power":"off"}` for the shutdown job.

Railway cron jobs run the service start command on the configured schedule, expect the process to finish and exit, use five-field crontab expressions, and evaluate schedules in UTC. Railway's current minimum interval between cron executions is 5 minutes.

## Environment Variables

Set these in each Railway service:

| Variable | Required | Description |
| --- | --- | --- |
| `KAMATERA_CLIENT_ID` | Yes | Kamatera API client id. |
| `KAMATERA_CLIENT_SECRET` | Yes | Kamatera API secret. |
| `KAMATERA_SERVER_ID` | Yes | Kamatera server id for your Windows 11 instance. |
| `KAMATERA_POWER` | Yes | `on` for the start service, `off` for the stop service. |
| `KAMATERA_API_BASE_URL` | No | Defaults to `https://console.kamatera.com`. |
| `KAMATERA_REQUEST_TIMEOUT_MS` | No | Defaults to `30000`. |
| `DRY_RUN` | No | Set to `true` to test without calling Kamatera. |

## Railway Setup

Create two Railway services from this same repo.

### Start Service

Set variables:

```text
KAMATERA_POWER=on
KAMATERA_CLIENT_ID=...
KAMATERA_CLIENT_SECRET=...
KAMATERA_SERVER_ID=...
```

Set the Railway service cron schedule to the UTC time you want the instance started.

Example: start every weekday at 07:00 UTC:

```text
0 7 * * 1-5
```

### Stop Service

Set variables:

```text
KAMATERA_POWER=off
KAMATERA_CLIENT_ID=...
KAMATERA_CLIENT_SECRET=...
KAMATERA_SERVER_ID=...
```

Set the Railway service cron schedule to the UTC time you want the instance stopped.

Example: stop every weekday at 19:00 UTC:

```text
0 19 * * 1-5
```

## Local Checks

Dry run the start job:

```bash
KAMATERA_SERVER_ID=123456 \
KAMATERA_POWER=on \
DRY_RUN=true \
npm start
```

Dry run the stop job:

```bash
KAMATERA_SERVER_ID=123456 \
KAMATERA_POWER=off \
DRY_RUN=true \
npm start
```

Run a syntax check:

```bash
npm run check
```

## Notes

- Railway cron schedules are UTC, so convert from your local timezone before setting the schedule.
- The script exits after one API request so Railway can mark each cron execution complete.
- Do not commit real Kamatera credentials. Store them only as Railway service variables.