<?php
// Handle PHP built-in server static file serving
if (php_sapi_name() === 'cli-server') {
    $url = parse_url($_SERVER['REQUEST_URI']);
    $file = __DIR__ . $url['path'];
    if (is_file($file)) {
        return false;
    }
}

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../config/database.php';
include_once '../utils/JwtHandler.php';
include_once '../controllers/AuthController.php';
include_once '../controllers/StudentController.php';
include_once '../controllers/AdminController.php';

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = explode('/', $uri);

// Assumes URL structure like /api/resource/action
// $uri[0] = '' (empty)
// $uri[1] = 'api'
// $uri[2] = resource (student, admin)
// $uri[3] = action

if (!isset($uri[2])) {
    echo json_encode(["message" => "API is running"]);
    exit();
}

$resource = $uri[2];
$action = $uri[3] ?? null;

$db = new Database();
$conn = $db->getConnection();

$authController = new AuthController($conn);
$studentController = new StudentController($conn);
$adminController = new AdminController($conn);

// Routing
if ($resource === 'student') {
    if ($action === 'register') {
        $authController->registerStudent();
    } elseif ($action === 'login') {
        $authController->loginStudent();
    } elseif ($action === 'application-status') {
         $studentController->getApplicationStatus();
    } elseif ($action === 'room-details') {
         $studentController->getRoomDetails();
    } elseif ($action === 'payments') {
         $studentController->getPayments();
    } elseif ($action === 'complaint') {
         $studentController->submitComplaint();
    } elseif ($action === 'get-complaints') {
         $studentController->getComplaints();
    } elseif ($action === 'apply') { // /api/student/apply
         $studentController->applyForHostel();
    } else {
        http_response_code(404);
        echo json_encode(["message" => "Endpoint not found"]);
    }
} elseif ($resource === 'admin') {
    if ($action === 'login') {
        $authController->loginAdmin();
    } elseif ($action === 'applications') {
        $adminController->getApplications();
    } elseif ($action === 'approve-application') {
        $adminController->approveApplication();
    } elseif ($action === 'reject-application') {
        $adminController->rejectApplication();
    } elseif ($action === 'allocate-room') {
        $adminController->allocateRoom();
    } elseif ($action === 'complaints') {
        $adminController->getComplaints();
    } elseif ($action === 'update-complaint-status') {
        $adminController->updateComplaintStatus();
    } elseif ($action === 'rooms') {
        $adminController->getRooms();
    } else {
         http_response_code(404);
         echo json_encode(["message" => "Endpoint not found"]);
    }
} elseif ($resource === 'hostel') {
     if ($action === 'apply') {
          $studentController->applyForHostel();
     }
} else {
    http_response_code(404);
    echo json_encode(["message" => "Resource not found"]);
}
?>
