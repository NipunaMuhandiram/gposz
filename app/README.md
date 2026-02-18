# Application Core (app)

This directory contains the core code of the application. It follows standard Laravel conventions but includes some specific architectural choices.

## Directory Structure

### Actions `app/Actions`
Contains single-purpose action classes that encapsulate business logic. This pattern helps keep controllers skinny and logic reusable.

### Http `app/Http`
Contains the HTTP layer of the application.
- **Controllers**: Handle incoming requests and return responses.
- **Middleware**: Filter HTTP requests entering the application.
- **Requests**: Form request validation logic.

### Models `app/Models`
Contains the Eloquent models for the application. These represent database tables and their relationships.

### Notifications `app/Notifications`
Contains notification classes for sending emails, SMS, or other alerts to users.

### Providers `app/Providers`
Contains service providers that bootstrap the application's services and bind classes into the service container.
