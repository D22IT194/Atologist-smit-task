<?php
// Ensure the dev origin is allowed (change in production)
$allowed_origin = 'http://localhost:3000';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// Always send Vary: Origin to prevent incorrect caching of responses
header('Vary: Origin');

// Send Access-Control-Allow-Origin correctly (echo back allowed origin only)
if ($origin === $allowed_origin) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
} else {
    // Optional: fallback to the configured allowed origin (or remove to strictly require matching origin)
    header("Access-Control-Allow-Origin: $allowed_origin");
}

// Common CORS response headers
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Origin, Accept, Content-Type, Authorization, X-Requested-With');
header('Access-Control-Max-Age: 86400'); // cache preflight for 1 day

// Handle preflight OPTIONS request early and return 200 with headers
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // No body for preflight; status 200 is important so browser accepts the preflight
    http_response_code(200);
    exit();
}

// Ensure responses are JSON for actual requests
header('Content-Type: application/json; charset=utf-8');

// Simple POST handling example (merge with your existing registration logic)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Read JSON body
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON']);
        exit();
    }

    // ...existing validation and registration logic...
    // Example response (replace with real handling)
    $email = $data['email'] ?? null;
    if (!$email) {
        http_response_code(422);
        echo json_encode(['error' => 'Email required']);
        exit();
    }

    // Pretend registration succeeded
    http_response_code(201);
    echo json_encode(['success' => true, 'email' => $email]);
    exit();
}

// If method not allowed
http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);