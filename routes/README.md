# Routes (routes)

This directory contains all of the route definitions for your application. By default, several route files are included with Laravel.

## Route Files

### Web Routes `routes/web.php`
These routes are loaded by the `RouteServiceProvider` within a group which contains the "web" middleware group. These routes serve the main entry points for the application, typically returning Inertia views.

### API Routes `routes/api.php`
These routes are loaded by the `RouteServiceProvider` within a group which is assigned the "api" middleware group. Routes in this file are stateless and are assigned the `api` middleware group.

### Console Routes `routes/console.php`
This file is used to define all of your closure based console commands. Each Closure is bound to a command instance allowing a simple approach to interacting with each command's IO methods.

### Settings Routes `routes/settings.php`
Routes specific to the application settings.
