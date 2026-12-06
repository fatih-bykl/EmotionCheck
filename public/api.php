<?php
/**
 * EmotionCheck - PHP Backend Gateway for cPanel / Shared Hosting
 * https://www.internetsihirbazi.com/emotioncheck/
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataDir = __DIR__ . '/data';
if (!file_exists($dataDir)) {
    @mkdir($dataDir, 0755, true);
}
// data/ klasörünü web'den erişime kapat
if (!file_exists($dataDir . '/.htaccess')) {
    @file_put_contents($dataDir . '/.htaccess', "Require all denied\nDeny from all\n");
}
$dbFile = $dataDir . '/emotioncheck_db.json';
// ToneCheck -> EmotionCheck: eski veritabanı dosyası varsa yeni ada taşı
$legacyDbFile = $dataDir . '/tonecheck_db.json';
if (!file_exists($dbFile) && file_exists($legacyDbFile)) {
    @rename($legacyDbFile, $dbFile);
}
// Eski /tonecheck/ kurulumundaki veriyi yeni /emotioncheck/ klasörüne kopyala
$legacySiteDb = dirname(__DIR__) . '/tonecheck/data/tonecheck_db.json';
if (!file_exists($dbFile) && file_exists($legacySiteDb)) {
    @copy($legacySiteDb, $dbFile);
}

// Initialize DB if not present
function getDb($dbFile) {
    if (!file_exists($dbFile)) {
        $initial = [
            'admin' => [
                'username' => 'admin',
                'password' => 'admin',
                'updatedAt' => date('c')
            ],
            'config' => [
                'geminiApiKey' => '',
                'model' => 'gemini-3.8-flash',
                'temperature' => 0.2,
                'filterSensitivity' => 'high',
                'customRules' => [
                    ['id' => '1', 'phrase' => 'bunu daha önce de konuştuk', 'tone' => 'Pasif-Agresif', 'weight' => 85],
                    ['id' => '2', 'phrase' => 'sen bilirsin', 'tone' => 'Pasif-Agresif', 'weight' => 80],
                    ['id' => '3', 'phrase' => 'saçmalık', 'tone' => 'Sert / Suçlayıcı', 'weight' => 95],
                    ['id' => '4', 'phrase' => 'derhal', 'tone' => 'Emir Verici / Otoriter', 'weight' => 90],
                    ['id' => '5', 'phrase' => 'ben sana demiştim', 'tone' => 'Üstten Bakıcı', 'weight' => 85]
                ]
            ],
            'users' => [
                [
                    'id' => 'usr_google_default',
                    'name' => 'Google Test Kullanıcısı',
                    'email' => 'kullanici@gmail.com',
                    'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
                    'provider' => 'google',
                    'role' => 'user',
                    'analysisCount' => 12,
                    'isBlocked' => false
                ]
            ],
            'logs' => [],
            'stats' => [
                'totalAnalyses' => 24,
                'mitigatedRisks' => 19,
                'activeSessions' => 5
            ]
        ];
        @file_put_contents($dbFile, json_encode($initial, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        return $initial;
    }
    $raw = @file_get_contents($dbFile);
    return json_decode($raw, true) ?: [];
}

function saveDb($dbFile, $data) {
    @file_put_contents($dbFile, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Read incoming input
$rawInput = file_get_contents('php://input');
$body = json_decode($rawInput, true) ?: [];

// Detect action from route or query param
$action = $_GET['action'] ?? $_GET['endpoint'] ?? $body['action'] ?? '';
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (empty($action)) {
    if (strpos($path, 'admin-login') !== false) $action = 'admin-login';
    elseif (strpos($path, 'analyze') !== false) $action = 'analyze';
    elseif (strpos($path, 'stats') !== false) $action = 'stats';
    elseif (strpos($path, 'config') !== false) $action = 'config';
    elseif (strpos($path, 'users') !== false) $action = 'users';
    elseif (strpos($path, 'logs') !== false) $action = 'logs';
    elseif (strpos($path, 'change-password') !== false) $action = 'change-password';
    elseif (strpos($path, 'google') !== false) $action = 'google';
}

$db = getDb($dbFile);

// 1. ANALYZE
if ($action === 'analyze') {
    $text = trim($body['text'] ?? '');
    $recipient = trim($body['recipient'] ?? 'patron');
    if (empty($text)) {
        http_response_code(400);
        echo json_encode(['error' => 'Lütfen bir metin girin.']);
        exit;
    }

    $apiKey = $db['config']['geminiApiKey'] ?? '';
    $result = null;

    // If Gemini API Key configured, call Google Gemini via cURL
    if (!empty($apiKey)) {
        $model = $db['config']['model'] ?? 'gemini-3.8-flash';
        $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key=" . urlencode($apiKey);

        $prompt = "Aşağıdaki metin '{$recipient}' kişisine gönderilmek üzere hazırlanmıştır. "
            . "Lütfen bir iletişim psikoloğu olarak analiz et ve SADECE saf JSON nesnesi döndür (markdown fences olmasın):\n"
            . "{\n"
            . "  \"tones\": [{\"label\":\"Pasif-Agresif\",\"percentage\":70,\"color\":\"#f59e0b\"},{\"label\":\"Suçlayıcı / Sert\",\"percentage\":20,\"color\":\"#ef4444\"},{\"label\":\"Profesyonel / Sakin\",\"percentage\":10,\"color\":\"#3b82f6\"}],\n"
            . "  \"perception\": \"Karşı tarafın hissedeceği psikolojik tepki\",\n"
            . "  \"dominantTone\": \"Pasif-Agresif (%70)\",\n"
            . "  \"riskLevel\": \"Yüksek Risk\",\n"
            . "  \"flaggedPhrases\": [{\"phrase\":\"sorunlu kelime\",\"type\":\"Pasif-Agresif\",\"reason\":\"sebep\"}],\n"
            . "  \"revisions\": {\n"
            . "    \"polite\": {\"title\":\"Daha Nazik & Empatik\",\"text\":\"...\",\"explanation\":\"...\",\"icon\":\"HeartHandshake\"},\n"
            . "    \"assertive\": {\"title\":\"Daha Net & Asertif\",\"text\":\"...\",\"explanation\":\"...\",\"icon\":\"Target\"},\n"
            . "    \"corporate\": {\"title\":\"Kurumsal & Resmi\",\"text\":\"...\",\"explanation\":\"...\",\"icon\":\"Building2\"},\n"
            . "    \"friendly\": {\"title\":\"Daha Dostane\",\"text\":\"...\",\"explanation\":\"...\",\"icon\":\"Smile\"}\n"
            . "  }\n"
            . "}\n\nMetin: " . $text;

        $payload = json_encode([
            'contents' => [
                ['parts' => [['text' => $prompt]]]
            ],
            'generationConfig' => [
                'temperature' => (float)($db['config']['temperature'] ?? 0.2)
            ]
        ]);

        $ch = curl_init($apiUrl);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        curl_setopt($ch, CURLOPT_TIMEOUT, 15);
        $resp = curl_exec($ch);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if (!$curlErr && $resp) {
            $parsedResp = json_decode($resp, true);
            $rawContent = $parsedResp['candidates'][0]['content']['parts'][0]['text'] ?? '';
            $cleaned = trim(preg_replace('/^```(?:json)?|```$/m', '', $rawContent));
            $jsonParsed = json_decode($cleaned, true);
            if (is_array($jsonParsed) && isset($jsonParsed['tones'])) {
                $result = $jsonParsed;
            }
        }
    }

    // Fallback Turkish rule engine if Gemini not called or failed
    if (!$result) {
        $lower = mb_strtolower($text, 'UTF-8');
        $passive = 20; $accusatory = 15; $commanding = 10; $defensive = 10; $pro = 25;
        $flagged = [];

        if (mb_strpos($lower, 'bunu daha önce') !== false || mb_strpos($lower, 'sen bilirsin') !== false || mb_strpos($lower, 'sağ ol ya') !== false) {
            $passive += 40;
            $flagged[] = ['phrase' => 'bunu daha önce de / sen bilirsin', 'type' => 'Pasif-Agresif', 'reason' => 'Üstü kapalı sitem içeriyor.'];
        }
        if (mb_strpos($lower, 'neden hala') !== false || mb_strpos($lower, 'saçmalık') !== false || mb_strpos($lower, 'rezalet') !== false) {
            $accusatory += 35;
            $flagged[] = ['phrase' => 'neden hala / saçmalık', 'type' => 'Suçlayıcı', 'reason' => 'Hesap sorucu ve suçlayıcı dil.'];
        }
        if (mb_strpos($lower, 'derhal') !== false || mb_strpos($lower, 'hemen') !== false) {
            $commanding += 40;
            $flagged[] = ['phrase' => 'derhal / hemen', 'type' => 'Emir Verici', 'reason' => 'Hiyerarşik emir kipi kullanılmış.'];
        }

        $tot = $passive + $accusatory + $commanding + $defensive + $pro;
        $tones = [
            ['label' => 'Pasif-Agresif', 'percentage' => (int)round(($passive/$tot)*100), 'color' => '#f59e0b'],
            ['label' => 'Suçlayıcı / Sert', 'percentage' => (int)round(($accusatory/$tot)*100), 'color' => '#ef4444'],
            ['label' => 'Emir Verici / Otoriter', 'percentage' => (int)round(($commanding/$tot)*100), 'color' => '#8b5cf6'],
            ['label' => 'Savunmacı', 'percentage' => (int)round(($defensive/$tot)*100), 'color' => '#d97706'],
            ['label' => 'Profesyonel / Sakin', 'percentage' => (int)max(5, 100 - round((($passive+$accusatory+$commanding+$defensive)/$tot)*100)), 'color' => '#10b981'],
        ];
        usort($tones, fn($a, $b) => $b['percentage'] <=> $a['percentage']);

        $perceptions = [
            'patron' => 'Patronunuz bu mesajı hiyerarşik sınırları zorlayan veya hesap sorucu bulabilir.',
            'es' => 'Eşiniz veya partneriniz bu ifadelerde küskünlük ve duygusal soğukluk hissedecektir.',
            'musteri' => 'Müşteriniz yetersiz empati ve ilgisizlik sezerek güvensizlik yaşayabilir.',
            'hoca' => 'Hocanız mesajı saygı sınırlarını aşan talepkar bir üslup olarak algılayabilir.',
            'arkadas' => 'İş arkadaşınız takım ruhuna aykırı ve gereksiz gergin bir ton hissedebilir.'
        ];

        $result = [
            'tones' => $tones,
            'perception' => $perceptions[$recipient] ?? 'Mesaj karşı tarafta savunma veya direnç hissi uyandırabilir.',
            'dominantTone' => "{$tones[0]['label']} (%{$tones[0]['percentage']})",
            'riskLevel' => $tones[0]['percentage'] > 35 ? 'Yüksek Risk' : 'Düşük / Orta Risk',
            'flaggedPhrases' => $flagged,
            'revisions' => [
                'polite' => [
                    'title' => 'Daha Nazik & Empatik',
                    'text' => 'Merhaba, süreçle ilgili son durumu kontrol edebilir miyiz? Desteğe ihtiyaç olan bir konu varsa lütfen iletiniz.',
                    'explanation' => 'Sert ifadeler elendi; rica ve iş birliği yaklaşımı eklendi.',
                    'icon' => 'HeartHandshake'
                ],
                'assertive' => [
                    'title' => 'Daha Net & Asertif',
                    'text' => 'İş planımızın aksamaması adına ilgili durum güncellemesini saat 16:00\'ya kadar iletmenizi rica ediyorum.',
                    'explanation' => 'Kabalığa düşmeden net saat ve hedef belirlendi.',
                    'icon' => 'Target'
                ],
                'corporate' => [
                    'title' => 'Kurumsal & Resmi',
                    'text' => 'Konuya ilişkin güncel durum raporunun tarafımıza bildirilmesini saygılarımla arz/rica ederim.',
                    'explanation' => 'Yazışma etiğine uygun resmi çerçeveye oturtuldu.',
                    'icon' => 'Building2'
                ],
                'friendly' => [
                    'title' => 'Dostane & Sıcak',
                    'text' => 'Selam! Konunun durumunu merak ettim, takıldığın bir şey olursa birlikte bakalım.',
                    'explanation' => 'Gerilimi düşüren yapıcı ve sıcak üslup.',
                    'icon' => 'Smile'
                ]
            ]
        ];
    }

    // Save audit log
    $db['logs'][] = [
        'id' => 'log_' . time(),
        'timestamp' => date('c'),
        'recipient' => $recipient,
        'dominantTone' => $result['dominantTone'],
        'riskLevel' => $result['riskLevel'],
        'sampleSnippet' => mb_substr($text, 0, 70) . '...',
        'recipientPerception' => $result['perception']
    ];
    $db['stats']['totalAnalyses'] = ($db['stats']['totalAnalyses'] ?? 0) + 1;
    saveDb($dbFile, $db);

    echo json_encode($result);
    exit;
}

// 2. ADMIN LOGIN
if ($action === 'admin-login') {
    $u = $body['username'] ?? '';
    $p = $body['password'] ?? '';
    $admin = $db['admin'];

    if ($u === $admin['username'] && $p === $admin['password']) {
        echo json_encode([
            'success' => true,
            'token' => 'adm_php_' . time(),
            'admin' => ['username' => $admin['username'], 'role' => 'super_admin']
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Hatalı kullanıcı adı veya şifre! (İlk giriş: admin / admin)']);
    }
    exit;
}

// 3. STATS
if ($action === 'stats') {
    $toneCounts = [
        'Pasif-Agresif' => 0,
        'Sert / Suçlayıcı' => 0,
        'Emir Verici' => 0,
        'Savunmacı' => 0,
        'Profesyonel / Sakin' => 0
    ];
    foreach ($db['logs'] as $log) {
        $t = $log['dominantTone'] ?? '';
        if (strpos($t, 'Pasif') !== false) $toneCounts['Pasif-Agresif']++;
        elseif (strpos($t, 'Suç') !== false || strpos($t, 'Sert') !== false) $toneCounts['Sert / Suçlayıcı']++;
        elseif (strpos($t, 'Emir') !== false) $toneCounts['Emir Verici']++;
        elseif (strpos($t, 'Savun') !== false) $toneCounts['Savunmacı']++;
        else $toneCounts['Profesyonel / Sakin']++;
    }

    echo json_encode([
        'totalAnalyses' => $db['stats']['totalAnalyses'] ?? 0,
        'mitigatedRisks' => $db['stats']['mitigatedRisks'] ?? 0,
        'totalUsers' => count($db['users'] ?? []),
        'toneDistribution' => $toneCounts,
        'recentLogs' => array_slice(array_reverse($db['logs']), 0, 10)
    ]);
    exit;
}

// 4. CONFIG GET / POST
if ($action === 'config') {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (isset($body['geminiApiKey'])) $db['config']['geminiApiKey'] = $body['geminiApiKey'];
        if (isset($body['model'])) $db['config']['model'] = $body['model'];
        if (isset($body['temperature'])) $db['config']['temperature'] = (float)$body['temperature'];
        if (isset($body['customRules'])) $db['config']['customRules'] = $body['customRules'];
        saveDb($dbFile, $db);
        echo json_encode(['success' => true, 'config' => $db['config']]);
    } else {
        $c = $db['config'];
        $c['hasApiKey'] = !empty($c['geminiApiKey']);
        $c['maskedApiKey'] = !empty($c['geminiApiKey']) ? substr($c['geminiApiKey'], 0, 4) . '...' . substr($c['geminiApiKey'], -4) : '';
        echo json_encode($c);
    }
    exit;
}

// 5. CHANGE PASSWORD
if ($action === 'change-password') {
    $cur = $body['currentPassword'] ?? '';
    $new = $body['newPassword'] ?? '';
    if ($cur !== $db['admin']['password']) {
        http_response_code(400);
        echo json_encode(['error' => 'Mevcut şifre hatalı.']);
        exit;
    }
    $db['admin']['password'] = $new;
    $db['admin']['updatedAt'] = date('c');
    saveDb($dbFile, $db);
    echo json_encode(['success' => true, 'message' => 'Şifre güncellendi.']);
    exit;
}

// 6. USERS
if ($action === 'users') {
    echo json_encode($db['users'] ?? []);
    exit;
}

// 7. LOGS
if ($action === 'logs') {
    echo json_encode(array_reverse($db['logs'] ?? []));
    exit;
}

// Default Health
echo json_encode([
    'status' => 'ok',
    'platform' => 'EmotionCheck PHP Gateway',
    'version' => '1.0.0',
    'time' => date('c')
]);
