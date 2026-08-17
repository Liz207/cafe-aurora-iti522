<?php
header('Content-Type: application/json');

$host = 'localhost';
$db = 'legacy_inventory';
$user = 'legacy_user';
$pass = 'Legacy2026Pass!';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Error de conexión a la base de datos']);
    exit;
}

$sql = "SELECT id, nombre, existencias, ubicacion FROM inventory ORDER BY id";
$result = $conn->query($sql);

$inventory = [];
while ($row = $result->fetch_assoc()) {
    $inventory[] = $row;
}

echo json_encode($inventory, JSON_UNESCAPED_UNICODE);

$conn->close();
?>
