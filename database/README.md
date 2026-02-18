# Database Application Logic (database)

This directory contains the database-related files for the application.

## Directory Structure

### Migrations `database/migrations`
Contains database migration files, which are version control for the database schema, allowing the team to modify and share the application's database schema.

### Seeders `database/seeders`
Contains database seeders, which populate the database with test data using model factories.

### Factories `database/factories`
Contains model factories, which provide a convenient way to create models for testing and seeding the database.

## Usage

- Run migrations: `php artisan migrate`
- Seed the database: `php artisan db:seed`
- Fresh migration with seed: `php artisan migrate:fresh --seed`
