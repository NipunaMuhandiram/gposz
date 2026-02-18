sudo apt install php-cli
sudo apt install composer
sudo apt install php8.2-mbstring
sudo apt install php8.2-intl
sudo apt install php8.2-xml
sudo apt install php8.2-sqlite3

composer install
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan db:seed
php artisan migrate:fresh --seed


1. npm run dev
2. php artisan serve
