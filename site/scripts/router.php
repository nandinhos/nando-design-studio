<?php
// Local dev/audit router for `php -S`: serves dist/ and maps /api/stats to api/stats.php (Caddy does this in production).
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($uri === '/api/stats') { require __DIR__ . '/../api/stats.php'; return true; }
$dist = realpath(__DIR__ . '/../dist');
$file = realpath($dist . $uri);
if ($file && str_starts_with($file, $dist) && is_file($file)) return false;
if ($file && is_dir($file) && is_file($file . '/index.html')) { $_SERVER['SCRIPT_NAME'] = $uri; readfile($file . '/index.html'); return true; }
http_response_code(404); readfile($dist . '/404.html'); return true;
