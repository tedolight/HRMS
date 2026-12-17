# Hadiya HRMS

The backend runs from a Git checkout with `npm.cmd start`. Start the **MySQL** service in XAMPP before starting HRMS.

The server uses the standard local XAMPP settings by default. It connects to MariaDB at `127.0.0.1:3306` as the local `root` user. On startup it creates the selected database when needed, applies `server/src/database/schema.sql`, and loads the starter data or imports the previous local records. An empty admin table triggers the first Super Admin prompt in an interactive terminal. Save the email and password you choose.

Use `server/.env.example` as a template for private `server/.env` settings. Admin, Employee, and Applicant sign-ins use signed JWTs with an eight-hour default lifetime. `JWT_EXPIRES_IN` controls that lifetime. During local setup, the server creates a private key in `server/data/` if `JWT_SECRET` is blank. In production, set `JWT_SECRET` to a random secret of at least 32 bytes. Existing users need to sign in again after upgrading to JWT sign-in.

## Database selection

- `hrms_hadiya_db` is the standard database for this project. The server continues to use an existing compatible installation there.
- If another HRMS project already uses that name with a different schema, this server uses `hrms_teddy_db` on that computer.
- Set the `DB_NAME` environment variable before starting if you need to select another compatible database explicitly. `DB_HOST`, `DB_PORT`, `DB_USER`, and `DB_PASSWORD` also support nonstandard MariaDB setups.

Check the active name and connection status after startup. [Database check](http://localhost:3000/api/health/db)

## Database files

| File                                        | Purpose                                                                           |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `server/src/database/schema.sql`            | Tables for accounts, workforce, attendance, leave, payroll, and the public portal |
| `server/src/database/schemaBootstrapper.js` | Database selection, automatic schema setup, and legacy data import                |
| `server/src/database/seed.js`               | First Super Admin setup                                                           |
| `server/src/database/migrate.js`            | Optional command-line migration entry point                                       |

`npm.cmd run migrate` applies the schema and any pending import. `npm.cmd run setup:admin` can create the first admin separately. For an unattended first-admin setup, supply `HRMS_INITIAL_ADMIN_EMAIL` and `HRMS_INITIAL_ADMIN_PASSWORD` as private environment variables.

## Move an existing installation

MariaDB holds employee accounts, department assignments, job grades, attendance, leave, payroll, applications, enquiries, and the other portal records. The first startup after upgrading imports `server/data/store.json` once. Keep the old file in a private backup alongside your SQL export.

1. On the old PC, let the updated backend start once so it can finish the import. Then stop the HRMS backend and keep XAMPP MySQL running.
2. In phpMyAdmin, select the database shown by your HRMS health check. Use **Export → Custom → SQL** and export all tables with both structure and data. Leave **Add CREATE DATABASE / USE statement** unchecked. Start XAMPP Apache for phpMyAdmin. [phpMyAdmin](http://localhost/phpmyadmin/)
3. On the new PC, create an empty database for this installation and import the SQL into it. If you chose a custom name, set `DB_NAME` to that name before starting the backend.
4. If you exported the old SQL database before upgrading, include the matching `server/data/store.json` on the new PC for the one-time import. Keep the SQL export, the legacy file, and your environment settings private.
5. Start HRMS and sign in with the restored accounts. Check a few employee, attendance, leave, payroll, and application records.
