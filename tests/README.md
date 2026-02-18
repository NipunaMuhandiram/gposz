# Tests (tests)

This directory contains the automated tests for the application. The project uses [Pest](https://pestphp.com/) and [PHPUnit](https://phpunit.de/).

## Directory Structure

### Feature `tests/Feature`
Contains feature tests, which test larger portions of your code, including how several objects interact with each other or even a full HTTP request to a JSON endpoint.

### Unit `tests/Unit`
Contains unit tests, which are tests that focus on a very small, isolated portion of your code. In fact, most unit tests probably focus on a single method.

### Test Configuration `tests/Pest.php`
The configuration file for Pest, where you can define test suites, uses, and other global settings.

## Running Tests

To run the tests, execute the following command:

```bash
php artisan test
```

Or using Pest directly:

```bash
./vendor/bin/pest
```
