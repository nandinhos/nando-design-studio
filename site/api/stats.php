<?php
/**
 * GET /api/stats — live numbers for nandinhos/nando-design-studio.
 *
 * Fetches the GitHub API with a read-only token (env GITHUB_TOKEN, optional) and caches the result
 * for STATS_TTL seconds (default 300) in STATS_CACHE_DIR, so visitors never hit GitHub's rate limit.
 * On a GitHub failure it records a cooldown window (STATS_ERR_TTL, default 60s) and serves the last
 * cached copy (marked stale) or 503/502 with Retry-After without hammering the GitHub API.
 */
declare(strict_types=1);

const REPO = 'nandinhos/nando-design-studio';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo json_encode(['error' => 'method_not_allowed']);
    exit;
}

$ttl = max(30, (int) (getenv('STATS_TTL') ?: 300));
$errTtl = max(10, (int) (getenv('STATS_ERR_TTL') ?: 60));
$dir = getenv('STATS_CACHE_DIR') ?: sys_get_temp_dir();
$cacheFile = rtrim($dir, '/') . '/nds-stats.json';
$errFile = rtrim($dir, '/') . '/nds-stats-err.json';

function cached(string $file): ?array
{
    if (!is_file($file)) {
        return null;
    }
    $data = json_decode((string) file_get_contents($file), true);
    return is_array($data) ? $data : null;
}

function gh(string $path): array
{
    $headers = [
        'Accept: application/vnd.github+json',
        'User-Agent: nando-design-studio-site',
        'X-GitHub-Api-Version: 2022-11-28',
    ];
    $token = getenv('GITHUB_TOKEN');
    if ($token) {
        $headers[] = 'Authorization: Bearer ' . $token;
    }
    $http = [
        'method' => 'GET',
        'header' => implode("\r\n", $headers),
        'timeout' => 6,
        'ignore_errors' => true,
    ];
    $ssl = [];
    // Optional outbound proxy (servers behind a corporate or sandbox proxy).
    $proxy = getenv('HTTPS_PROXY') ?: getenv('https_proxy');
    if ($proxy && ($p = parse_url($proxy)) && isset($p['host'], $p['port'])) {
        $http['proxy'] = 'tcp://' . $p['host'] . ':' . $p['port'];
        $http['request_fulluri'] = true;
        if (isset($p['user'])) {
            $http['header'] .= "\r\nProxy-Authorization: Basic " . base64_encode(urldecode($p['user']) . ':' . urldecode($p['pass'] ?? ''));
        }
    }
    $ca = getenv('SSL_CERT_FILE');
    if ($ca && is_file($ca)) {
        $ssl['cafile'] = $ca;
    }
    $ctx = stream_context_create(['http' => $http, 'ssl' => $ssl]);
    $body = @file_get_contents('https://api.github.com' . $path, false, $ctx);
    $status = 0;
    foreach ($http_response_header ?? [] as $h) {
        if (preg_match('#^HTTP/\S+\s+(\d{3})#', $h, $m)) {
            $status = (int) $m[1];
        }
    }
    if ($body === false || $status < 200 || $status >= 300) {
        throw new RuntimeException("GitHub {$path}: {$status}");
    }
    $json = json_decode($body, true);
    if (!is_array($json)) {
        throw new RuntimeException("GitHub {$path}: invalid JSON");
    }
    return $json;
}

function weeks(array $commits, int $now): array
{
    $weeks = array_fill(0, 12, 0);
    foreach ($commits as $c) {
        $t = strtotime($c['commit']['committer']['date'] ?? '');
        if ($t === false) {
            continue;
        }
        $age = intdiv($now - $t, 7 * 86400);
        if ($age >= 0 && $age < 12) {
            $weeks[11 - $age]++;
        }
    }
    return $weeks;
}

$cache = cached($cacheFile);
$now = time();
if ($cache && ($now - (int) ($cache['_cachedAt'] ?? 0)) < $ttl) {
    unset($cache['_cachedAt']);
    header('Cache-Control: public, max-age=60');
    header('X-Cache: HIT');
    echo json_encode($cache, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$err = cached($errFile);
if ($err && ($remaining = ((int) ($err['until'] ?? 0)) - $now) > 0) {
    header('Cache-Control: no-store');
    header('Retry-After: ' . $remaining);
    if ($cache) {
        unset($cache['_cachedAt']);
        header('X-Cache: STALE');
        echo json_encode($cache + ['stale' => true], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    } else {
        http_response_code(503);
        header('X-Cache: BACKOFF');
        echo json_encode(['error' => 'github_unavailable', 'retryAfter' => $remaining]);
    }
    exit;
}

try {
    $now = time();
    $since = gmdate('Y-m-d\TH:i:s\Z', $now - 84 * 86400);
    $repo = gh('/repos/' . REPO);
    $commits = gh('/repos/' . REPO . '/commits?per_page=100&since=' . rawurlencode($since));
    try {
        $releases = gh('/repos/' . REPO . '/releases?per_page=1');
    } catch (Throwable) {
        $releases = [];
    }
    $c0 = $commits[0] ?? null;
    $r0 = $releases[0] ?? null;
    $out = [
        'stars' => (int) $repo['stargazers_count'],
        'forks' => (int) $repo['forks_count'],
        'issues' => (int) $repo['open_issues_count'],
        'watchers' => (int) ($repo['subscribers_count'] ?? 0),
        'pushedAt' => $repo['pushed_at'] ?? null,
        'lastCommit' => $c0 ? [
            'sha' => substr((string) $c0['sha'], 0, 7),
            'message' => strtok((string) $c0['commit']['message'], "\n"),
            'date' => $c0['commit']['committer']['date'],
            'url' => $c0['html_url'],
        ] : null,
        'weeks' => weeks($commits, $now),
        'release' => $r0 ? ['tag' => $r0['tag_name'], 'date' => $r0['published_at'], 'url' => $r0['html_url']] : null,
        'fetchedAt' => gmdate('Y-m-d\TH:i:s\Z', $now),
    ];
    @file_put_contents($cacheFile, json_encode($out + ['_cachedAt' => $now], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    if (is_file($errFile)) {
        @unlink($errFile);
    }
    header('Cache-Control: public, max-age=60');
    header('X-Cache: MISS');
    echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
    $failedAt = time();
    error_log('[nds-stats] ' . $e->getMessage());
    @file_put_contents(
        $errFile,
        json_encode(['failedAt' => $failedAt, 'until' => $failedAt + $errTtl, 'reason' => $e->getMessage()], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        LOCK_EX
    );
    header('Cache-Control: no-store');
    header('Retry-After: ' . $errTtl);
    if ($cache) {
        unset($cache['_cachedAt']);
        header('X-Cache: STALE');
        echo json_encode($cache + ['stale' => true], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    } else {
        http_response_code(502);
        echo json_encode(['error' => 'github_unavailable', 'retryAfter' => $errTtl]);
    }
}
