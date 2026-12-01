<?php
class AuthController {
    private $conn;
    private $jwt;

    public function __construct($db) {
        $this->conn = $db;
        $this->jwt = new JwtHandler();
    }

    public function registerStudent() {
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->registration_number) && !empty($data->email) && !empty($data->password)) {
            $query = "INSERT INTO students (registration_number, full_name, email, phone, faculty, gender, password_hash, address, guardian_name, guardian_phone) VALUES (:reg_no, :name, :email, :phone, :faculty, :gender, :password, :address, :g_name, :g_phone)";
            $stmt = $this->conn->prepare($query);
            
            $password_hash = password_hash($data->password, PASSWORD_BCRYPT);
            
            $stmt->bindParam(':reg_no', $data->registration_number);
            $stmt->bindParam(':name', $data->full_name);
            $stmt->bindParam(':email', $data->email);
            $stmt->bindParam(':phone', $data->phone);
            $stmt->bindParam(':faculty', $data->faculty);
            $stmt->bindParam(':gender', $data->gender);
            $stmt->bindParam(':password', $password_hash);
            $stmt->bindParam(':address', $data->address);
            $stmt->bindParam(':g_name', $data->guardian_name);
            $stmt->bindParam(':g_phone', $data->guardian_phone);

            try {
                if($stmt->execute()) {
                    http_response_code(201);
                    echo json_encode(["message" => "User was created."]);
                }
            } catch (PDOException $e) {
                http_response_code(400);
                echo json_encode(["message" => "Unable to create user. " . $e->getMessage()]);
            }
        } else {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data."]);
        }
    }

    public function loginStudent() {
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "SELECT id, full_name, password_hash, registration_number FROM students WHERE registration_number = :reg_no LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':reg_no', $data->registration_number);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if(password_verify($data->password, $row['password_hash'])) {
                $token = $this->jwt->encode(["data" => ["id" => $row['id'], "role" => "student", "name" => $row['full_name']]]);
                echo json_encode(["message" => "Successful login.", "token" => $token, "user" => ["id" => $row['id'], "name" => $row['full_name'], "registration_number" => $row['registration_number'], "role" => "student"]]);
            } else {
                http_response_code(401);
                echo json_encode(["message" => "Invalid password."]);
            }
        } else {
             http_response_code(401);
             echo json_encode(["message" => "User not found."]);
        }
    }

    public function loginAdmin() {
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "SELECT id, username, password_hash, role FROM admins WHERE username = :username LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':username', $data->username);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if(password_verify($data->password, $row['password_hash'])) {
                $token = $this->jwt->encode(["data" => ["id" => $row['id'], "role" => "admin", "admin_role" => $row['role']]]);
                echo json_encode(["message" => "Successful login.", "token" => $token, "user" => ["id" => $row['id'], "username" => $row['username'], "role" => "admin"]]);
            } else {
                http_response_code(401);
                echo json_encode(["message" => "Invalid password."]);
            }
        } else {
             http_response_code(401);
             echo json_encode(["message" => "Admin not found."]);
        }
    }
}
?>
