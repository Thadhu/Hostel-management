<?php
include_once 'config/database.php';

$db = new Database();
$conn = $db->getConnection();

try {
    $sql = "ALTER TABLE complaints ADD COLUMN image_path VARCHAR(255) DEFAULT NULL";
    $conn->exec($sql);
    echo "Column 'image_path' added successfully to 'complaints' table.";
} catch (PDOException $e) {
    echo "Error updating table: " . $e->getMessage();
}
?>
