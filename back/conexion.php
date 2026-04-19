<?php
// conexion.php
$host = "localhost";
$user = "root";
$pass = "";
$db   = "ig-fllwrs";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // CORRECCIÓN DE HORA: Configura la zona horaria para la sesión actual
    $pdo->exec("SET time_zone = '-06:00'"); 

} catch (PDOException $e) {
    header('Content-Type: application/json');
    echo json_encode(["success" => false, "error" => "Error de conexión: " . $e->getMessage()]);
    exit;
}
?>