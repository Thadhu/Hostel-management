<?php
class JwtHandler {
    private $secret = "YourSecretKeyShouldBeLongAndSecure"; 

    public function encode($data) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $payload = json_encode($data);
        
        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $this->secret, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public function decode($token) {
        $parts = explode('.', $token);
        if (count($parts) != 3) return null;
        
        $header = $parts[0];
        $payload = $parts[1];
        $signature_provided = $parts[2];

        $signature = hash_hmac('sha256', $header . "." . $payload, $this->secret, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        if ($base64UrlSignature === $signature_provided) {
             // Handle base64url decoding with padding
             $payload_encoded = str_replace(['-', '_'], ['+', '/'], $payload);
             $padding = strlen($payload_encoded) % 4;
             if ($padding > 0) {
                 $payload_encoded .= str_repeat('=', 4 - $padding);
             }
             return json_decode(base64_decode($payload_encoded), true);
        }
        return null;
    }
}
?>
