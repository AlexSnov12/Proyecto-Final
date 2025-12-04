<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'database.php';

$db = new Database();
$conn = $db->getConnection();

$action = $_POST['action'] ?? '';

$response = [
    'success' => false,
    'message' => 'Acción no válida'
];

try {
    switch ($action) {
        case 'create':
            // Crear nuevo registro
            $nombre = trim($_POST['nombre'] ?? '');
            $telefono = trim($_POST['telefono'] ?? '');
            $email = trim($_POST['email'] ?? '');
            $asistentes = intval($_POST['asistentes'] ?? 1);
            
            if (empty($nombre) || empty($telefono)) {
                $response['message'] = 'Nombre y teléfono son requeridos';
                break;
            }
            
            $folio = $db->generateFolio();
            
            $stmt = $conn->prepare("INSERT INTO registros (folio, nombre, telefono, email, asistentes) 
                                   VALUES (?, ?, ?, ?, ?)");
            
            if ($stmt->execute([$folio, $nombre, $telefono, $email, $asistentes])) {
                $response['success'] = true;
                $response['message'] = 'Registro creado exitosamente';
                $response['folio'] = $folio;
                $response['data'] = [
                    'folio' => $folio,
                    'nombre' => $nombre,
                    'telefono' => $telefono,
                    'email' => $email,
                    'asistentes' => $asistentes
                ];
            } else {
                $response['message'] = 'Error al crear registro';
            }
            break;
            
        case 'read':
            // Leer registro por folio
            $folio = trim($_POST['folio'] ?? '');
            
            if (empty($folio)) {
                $response['message'] = 'Folio requerido';
                break;
            }
            
            $stmt = $conn->prepare("SELECT * FROM registros WHERE folio = ?");
            $stmt->execute([$folio]);
            $registro = $stmt->fetch();
            
            if ($registro) {
                $response['success'] = true;
                $response['message'] = 'Registro encontrado';
                $response['data'] = $registro;
            } else {
                $response['message'] = 'Registro no encontrado';
            }
            break;
            
        case 'update':
            // Actualizar registro
            $folio = trim($_POST['folio'] ?? '');
            $nuevoNombre = trim($_POST['nombre'] ?? '');
            $nuevoTelefono = trim($_POST['telefono'] ?? '');
            
            if (empty($folio)) {
                $response['message'] = 'Folio requerido';
                break;
            }
            
            // Verificar que el registro existe
            $stmt = $conn->prepare("SELECT * FROM registros WHERE folio = ?");
            $stmt->execute([$folio]);
            
            if (!$stmt->fetch()) {
                $response['message'] = 'Registro no encontrado';
                break;
            }
            
            // Construir consulta dinámica
            $updates = [];
            $params = [];
            
            if (!empty($nuevoNombre)) {
                $updates[] = "nombre = ?";
                $params[] = $nuevoNombre;
            }
            
            if (!empty($nuevoTelefono)) {
                $updates[] = "telefono = ?";
                $params[] = $nuevoTelefono;
            }
            
            if (empty($updates)) {
                $response['message'] = 'No hay cambios para actualizar';
                break;
            }
            
            $params[] = $folio; // Para el WHERE
            
            $sql = "UPDATE registros SET " . implode(", ", $updates) . " WHERE folio = ?";
            $stmt = $conn->prepare($sql);
            
            if ($stmt->execute($params)) {
                $response['success'] = true;
                $response['message'] = 'Registro actualizado exitosamente';
                $response['folio'] = $folio;
            } else {
                $response['message'] = 'Error al actualizar registro';
            }
            break;
            
        case 'delete':
            // Eliminar registro
            $folio = trim($_POST['folio'] ?? '');
            
            if (empty($folio)) {
                $response['message'] = 'Folio requerido';
                break;
            }
            
            $stmt = $conn->prepare("DELETE FROM registros WHERE folio = ?");
            
            if ($stmt->execute([$folio])) {
                if ($stmt->rowCount() > 0) {
                    $response['success'] = true;
                    $response['message'] = 'Registro eliminado exitosamente';
                } else {
                    $response['message'] = 'Registro no encontrado';
                }
            } else {
                $response['message'] = 'Error al eliminar registro';
            }
            break;
            
        case 'list':
            // Listar todos los registros
            $stmt = $conn->query("SELECT * FROM registros ORDER BY fecha_registro DESC LIMIT 50");
            $registros = $stmt->fetchAll();
            
            $response['success'] = true;
            $response['message'] = 'Registros obtenidos';
            $response['data'] = $registros;
            break;
            
        default:
            $response['message'] = 'Acción no especificada';
            break;
    }
} catch (PDOException $e) {
    $response['message'] = 'Error en la base de datos: ' . $e->getMessage();
}

echo json_encode($response);
?>