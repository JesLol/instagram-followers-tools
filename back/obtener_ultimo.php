<?php
// obtener_ultimo.php
require_once 'conexion.php';

header('Content-Type: application/json');

try {
    // Traemos el último registro basado en la fecha
    $sql = "SELECT `lista-json`, `fecha` FROM `jesus-followers-list` ORDER BY `fecha` DESC LIMIT 1";
    $stmt = $pdo->query($sql);
    $registro = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($registro) {
        echo json_encode([
            "success" => true,
            "data" => json_decode($registro['lista-json']),
            "fecha" => $registro['fecha']
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "La base de datos está vacía"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
?>