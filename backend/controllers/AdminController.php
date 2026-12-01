<?php
class AdminController {
    private $conn;
    private $jwt;

    public function __construct($db) {
        $this->conn = $db;
        $this->jwt = new JwtHandler();
    }

    private function isAdmin() {
        $authHeader = null;
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
        } elseif (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            if (isset($headers['Authorization'])) {
                $authHeader = $headers['Authorization'];
            }
        }

        if ($authHeader) {
            $token = str_replace("Bearer ", "", $authHeader);
            $data = $this->jwt->decode($token);
            if ($data && isset($data['data']['role']) && $data['data']['role'] === 'admin') {
                return true;
            }
        }
        return false;
    }

    public function getApplications() {
        if (!$this->isAdmin()) {
            http_response_code(403);
            echo json_encode(["message" => "Forbidden"]);
            return;
        }

        $query = "SELECT ha.*, s.full_name, s.registration_number, s.address, s.guardian_name, s.guardian_phone, ra.room_id as allocated_room_id, r.room_number as allocated_room_number 
                  FROM hostel_applications ha 
                  JOIN students s ON ha.student_id = s.id 
                  LEFT JOIN room_allocations ra ON s.id = ra.student_id
                  LEFT JOIN rooms r ON ra.room_id = r.id";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function approveApplication() {
        if (!$this->isAdmin()) {
            http_response_code(403);
             echo json_encode(["message" => "Forbidden"]);
             return;
        }
        $data = json_decode(file_get_contents("php://input"));
        $query = "UPDATE hostel_applications SET application_status = 'Approved' WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $data->application_id);
        
        if($stmt->execute()) echo json_encode(["message" => "Application approved"]);
        else { http_response_code(500); echo json_encode(["message" => "Failed to update"]); }
    }

    public function rejectApplication() {
         if (!$this->isAdmin()) {
             http_response_code(403);
              echo json_encode(["message" => "Forbidden"]);
              return;
         }
         $data = json_decode(file_get_contents("php://input"));
         $query = "UPDATE hostel_applications SET application_status = 'Rejected' WHERE id = :id";
         $stmt = $this->conn->prepare($query);
         $stmt->bindParam(':id', $data->application_id);
         
         if($stmt->execute()) echo json_encode(["message" => "Application rejected"]);
         else { http_response_code(500); echo json_encode(["message" => "Failed to update"]); }
    }

    public function allocateRoom() {
        if (!$this->isAdmin()) {
            http_response_code(403);
             echo json_encode(["message" => "Forbidden"]);
             return;
        }
        $data = json_decode(file_get_contents("php://input"));
        
        // Transaction to ensure atomicity
        $this->conn->beginTransaction();
        try {
            // Allocate Room
            $query = "INSERT INTO room_allocations (student_id, room_id) VALUES (:sid, :rid)";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(':sid', $data->student_id);
            $stmt->bindParam(':rid', $data->room_id);
            $stmt->execute();

            // Update Room Availability
            $query2 = "UPDATE rooms SET available_beds = available_beds - 1 WHERE id = :rid";
            $stmt2 = $this->conn->prepare($query2);
            $stmt2->bindParam(':rid', $data->room_id);
            $stmt2->execute();
            
            $this->conn->commit();
            echo json_encode(["message" => "Room allocated successfully"]);
        } catch (Exception $e) {
            $this->conn->rollBack();
            http_response_code(500);
            echo json_encode(["message" => "Failed to allocate room: " . $e->getMessage()]);
        }
    }

    public function getComplaints() {
        if (!$this->isAdmin()) {
             http_response_code(403);
             echo json_encode(["message" => "Forbidden"]);
             return;
        }
        $query = "SELECT c.*, s.full_name, s.registration_number FROM complaints c JOIN students s ON c.student_id = s.id";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function updateComplaintStatus() {
         if (!$this->isAdmin()) {
              http_response_code(403);
              echo json_encode(["message" => "Forbidden"]);
              return;
         }
         $data = json_decode(file_get_contents("php://input"));
         $query = "UPDATE complaints SET status = :status WHERE id = :id";
         $stmt = $this->conn->prepare($query);
         $stmt->bindParam(':status', $data->status);
         $stmt->bindParam(':id', $data->complaint_id);
         
         if($stmt->execute()) echo json_encode(["message" => "Complaint updated"]);
         else { http_response_code(500); echo json_encode(["message" => "Failed to update"]); }
    }

    public function getRooms() {
        if (!$this->isAdmin()) {
             http_response_code(403);
             echo json_encode(["message" => "Forbidden"]);
             return;
        }
        $query = "SELECT * FROM rooms WHERE available_beds > 0 ORDER BY hostel_block, room_number";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
}
?>
