<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/reset-password/{token}', function (Request $request, string $token) {
    $email = $request->query('email', '');
    $frontendUrl = 'http://127.0.0.1:5173/reset-password/'.$token;

    if ($email !== '') {
        $frontendUrl .= '?email='.urlencode($email);
    }

    return redirect()->away($frontendUrl);
})->name('password.reset');
