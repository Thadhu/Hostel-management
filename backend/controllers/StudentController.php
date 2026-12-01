<?php
class StudentController {
    private $conn;
    private $jwt;

    public function __construct($db) {
        $this->conn = $db;
        $this->jwt = new JwtHandler();
    }

    private function getUserIdFromToken(&$errorMsg = "") {
        $authHeader = null;
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            if (isset($headers['Authorization'])) {
                $authHeader = $headers['Authorization'];
            }
        }

        if (!$authHeader) {
            $errorMsg = "Authorization header missing";
            return null;
        }

        $token = str_replace("Bearer ", "", $authHeader);
        $data = $this->jwt->decode($token);
        
        if (!$data) {
            $errorMsg = "Token decoding failed or invalid signature";
            return null;
        }

        if (!isset($data['data']['id'])) {
            $errorMsg = "Token missing user ID";
            return null;
        }

        if ($data['data']['role'] !== 'student') {
             $errorMsg = "Role is not student (Actual: " . ($data['data']['role'] ?? 'none') . ")";
             return null;
        }
        
        return $data['data']['id'];
    }

    public function applyForHostel() {
        $errorMsg = "";
        $student_id = $this->getUserIdFromToken($errorMsg);
        if (!$student_id) {
            http_response_code(401);
            echo json_encode(["message" => "Unauthorized: " . $errorMsg]);
            return;
        }

        $data = json_decode(file_get_contents("php://input"));
        
        $query = "INSERT INTO hostel_applications (student_id, academic_year, hostel_block, room_type) VALUES (:sid, :year, :block, :type)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $student_id);
        $stmt->bindParam(':year', $data->academic_year);
        $stmt->bindParam(':block', $data->hostel_block);
        $stmt->bindParam(':type', $data->room_type);

        if($stmt->execute()) {
            echo json_encode(["message" => "Application submitted successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to submit application"]);
        }
    }

    public function getApplicationStatus() {
        $student_id = $this->getUserIdFromToken();
        if (!$student_id) {
             http_response_code(401);
             echo json_encode(["message" => "Unauthorized"]);
             return;
        }

        $query = "SELECT * FROM hostel_applications WHERE student_id = :sid ORDER BY applied_date DESC LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $student_id);
        $stmt->execute();
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($result ? $result : ["message" => "No applications found"]);
    }

    public function getRoomDetails() {
        $student_id = $this->getUserIdFromToken();
        if (!$student_id) {
             http_response_code(401);
             echo json_encode(["message" => "Unauthorized"]);
             return;
        }
        
        $query = "SELECT r.*, ra.allocation_date FROM room_allocations ra JOIN rooms r ON ra.room_id = r.id WHERE ra.student_id = :sid";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $student_id);
        $stmt->execute();
        
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }

    public function getPayments() {
         $student_id = $this->getUserIdFromToken();
         if (!$student_id) {
              http_response_code(401);
              echo json_encode(["message" => "Unauthorized"]);
              return;
         }
         
         $query = "SELECT * FROM payments WHERE student_id = :sid";
         $stmt = $this->conn->prepare($query);
         $stmt->bindParam(':sid', $student_id);
         $stmt->execute();
         
         echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function submitComplaint() {
        $student_id = $this->getUserIdFromToken();
        if (!$student_id) {
             http_response_code(401);
             echo json_encode(["message" => "Unauthorized"]);
             return;
        }

        // Use $_POST since we are using FormData (multipart/form-data)
        $complaint_type = $_POST['complaint_type'] ?? '';
        $description = $_POST['description'] ?? '';
        $image_path = null;

        // Handle File Upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = __DIR__ . '/../public/uploads/complaints/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            
            $fileExt = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
            $allowed = ['jpg', 'jpeg', 'png', 'gif'];
            
            if (in_array($fileExt, $allowed)) {
                $fileName = uniqid('img_', true) . '.' . $fileExt;
                $targetPath = $uploadDir . $fileName;
                if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
                    $image_path = 'uploads/complaints/' . $fileName;
                }
            }
        }
        
        $query = "INSERT INTO complaints (student_id, complaint_type, description, image_path) VALUES (:sid, :type, :desc, :img)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $student_id);
        $stmt->bindParam(':type', $complaint_type);
        $stmt->bindParam(':desc', $description);
        $stmt->bindParam(':img', $image_path);
        
        if($stmt->execute()) {
             echo json_encode(["message" => "Complaint submitted"]);
        } else {
             http_response_code(500);
             echo json_encode(["message" => "Failed to submit complaint"]);
        }
    }

    public function getComplaints() {
        $student_id = $this->getUserIdFromToken();
        if (!$student_id) {
             http_response_code(401);
             echo json_encode(["message" => "Unauthorized"]);
             return;
        }
        
        $query = "SELECT * FROM complaints WHERE student_id = :sid ORDER BY created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sid', $student_id);
        $stmt->execute();
        
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
}
?>
