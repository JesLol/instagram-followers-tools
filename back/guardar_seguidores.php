<?php
// guardar_seguidores.php
require_once 'conexion.php';

// Obtener el JSON crudo del cuerpo de la petición
$jsonInput = file_get_contents('php://input');

if (!empty($jsonInput)) {
    try {
        $sql = "INSERT INTO `jesus-followers-list` (`lista-json`, `fecha`) VALUES (:json, NOW())";
        $stmt = $pdo->prepare($sql);
        
        $stmt->execute([':json' => $jsonInput]);

        echo json_encode(["success" => true, "message" => "Registro insertado con éxito"]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "No se recibieron datos"]);
}
?>