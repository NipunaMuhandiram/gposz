<?php

use App\Http\Controllers\Api\GlassTypeController;
use Illuminate\Support\Facades\Route;

Route::apiResource('glass-types', GlassTypeController::class);
