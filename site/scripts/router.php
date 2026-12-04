<?php
// Local dev/audit router for `php -S`: serves dist/ and maps /api/stats to api/stats.php (Caddy does this in production).
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if ($uri === '/api/stats') {
    require __DIR__ . '/../api/stats.php';
    return true;
}

$dist = realpath(__DIR__ . '/../dist');
if ($dist === false) {
    http_response_code(500);
    return true;
}

$decoded = rawurldecode($uri);
$candidate = realpath($dist . $decoded);
$inDist = $candidate !== false && ($candidate === $dist || str_starts_with($candidate, $dist . DIRECTORY_SEPARATOR));

if ($inDist && is_file($candidate)) {
    return false;
}

if ($inDist && is_dir($candidate) && is_file($candidate . DIRECTORY_SEPARATOR . 'index.html')) {
    if (!str_ends_with($uri, '/')) {
        $query = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_QUERY);
        $loc = $uri . '/' . ($query ? '?' . $query : '');
        header('Location: ' . $loc, true, 301);
        return true;
    }
    $_SERVER['SCRIPT_NAME'] = $uri;
    header('Content-Type: text/html; charset=utf-8');
    readfile($candidate . DIRECTORY_SEPARATOR . 'index.html');
    return true;
}

http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
$notFound = $dist . DIRECTORY_SEPARATOR . '404.html';
if (is_file($notFound)) {
    readfile($notFound);
}
return true;
