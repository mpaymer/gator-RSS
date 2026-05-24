# Gator

RSS aggreGATOR, right in your console! 🐊

## What is Gator?

Gator is a Node CLI application written in TypeScript designed to aggregate RSS feeds and display posts in the console.

The Gator CLI allows you to:

- Add RSS feeds from across the internet
- Track the feeds and posts from those feeds in a PostgreSQL database
- Create users that can follow and unfollow feeds other users have added
- View summaries of the aggregated posts in the terminal, with a link to the full post

## Getting Started

To get started with Gator, you will need to have the following on your machine:

1. A copy of this repository on your machine (you will need to build this project from source).

```sh
git clone "https://github.com/mpaymer/gator-RSS.git"
```

2. Node installed. This project will work for node version 22.15.0 or below. I recommend using [NVM](https://github.com/nvm-sh/nvm) with a `.nvmrc` file in the root of the project with the following snippet of text:

```text
22.15.0
```

3. [PostgreSQL](https://github.com/nvm-sh/nvm) installed. Follow the PostgreSQL instructions for installing for your OS if you don't already have it installed. If you are using Linux:

```sh
sudo apt update
sudo apt install postgresql postgresql-contrib
```

4. In your home directory, use the following command to create the configuration file needed for this project.

```sh
cat > ~/.gatorconfig.json <<'EOF'
{
  "db_url": "postgres_connection_string_goes_here",
  "current_user_name": "username_goes_here"
}
EOF
```

## Build the Project

1. In the root of your project, run the following command to bring in all dependencies.

```sh
npm install
```

2. Create the `Gator` database in Postgres. The steps below will use the `psql` command line utility.

- Enter the `psql` shell as the `postgres` (root) user.

```sh
sudo -u postgres psql
```

- Create the gator database

```sh
CREATE DATABASE gator;
```

- Connect to the new database

```sh
\c gator
```

- Set the `postgres` user password for the new databas

```shell
gator=# ALTER USER postgres PASSWORD 'password_here'
```

3. Update the `~./gatorconfig.json` file with the postgres connection string. The user should be whatever user created the database (most likely `postgres`) and the password should be whatever password was created in the previous step. The port for postgres is typically **5432** and the database name is `gator` or whatever name was given in the previous step:

```text
postgres://username:password@host:port/database?sslmode=disable
```

The connection might look like this:

```text
postgres://postgres:password@localhost/gator?sslmode=disable
```

4. Run the Drizzle migrations.

This project uses drizzle as the ORM. In the root of your project run the following commands:

```sh
npm run start generate
npm run start migrate
```

A new folder `drizzle` should have been created. If you inspect the `gator` database you should see 4 new tables:

- feed_follows
- feeds
- posts
- users

## Using the CLI

Now that the project and database are built, you are ready to start running some commands!

### Creating users

The first command you will likely want to run is `register`. This command will create a new user if they don't already exist and set them as the current user.

```sh
npm run start register "<user_name>"
```

If you create multiple users you can switch between them like so:

```sh
npm run start login "<user_name>"
```

If you want to see a list of all the users you can run:

```sh
npm run start users
```

The currently logged in user will be marked with an asterick `(*)`

### Adding and following feeds

An RSS aggreagtor wouldn't be very useful without having RSS feeds to follow!

You can follow a feed using the following command:

```sh
npm run start addfeed "<feed_name>" "<feed_url>"
```

For example, to add hacker news:

```sh
npm run start addfeed "Hacker News" "https://news.ycombinator.com/rss"
```

If you want to list all of the feeds in Gator, you can run the following command which will print out to the console a list of all the feeds along with their name and url:

```sh
npm run start feeds
```

If you want to follow one of the feeds in that list, you can run the following command:

```sh
npm run start follow "<feed_url>"
```

If you want to un-follow a feed, you can do the reverse:

```sh
npm run start unfollow "<feed_url>"
```

If you want to list all of the feeds the currently logged in user is following, you can run the command:

```sh
npm run start following
```

### Feed Aggregate Service

In order to aggregate posts from your various feeds you are following, you can run the following command:

```sh
npm run start agg "<duration_string>"
```

`duration_string` is text like:

- `1m`
- `5m`
- `1hr`

You can see more examples of duration string here [duration string MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat/format).

This command will start a background service checking for new posts in the feeds you follow every period as specified in the duration string. For example, a duration string of `5m` will check your feeds for new posts every 5 minutes.

The service will continue until it is stopped manually with `CTRL + C` in your terminal, or if the terminal instance is killed.

New posts will be added to your postgres database.

### Reading Posts

To read the posts you've added to your database you can run the command:

```sh
npm run start browse "[limit]"
```

`limit` is an optional number (3, 5, etc.) to limit the number of posts returned. If `limit` is not specified, it will default to 2 posts.

The posts will be returned with the most recently published posts first.

### Resetting the database

If you want to clear out the database and get a fresh start, you can run the command:

```sh
npm run start reset
```

> [!WARNING]
> This command will delete all records in the entire database, including all users.
