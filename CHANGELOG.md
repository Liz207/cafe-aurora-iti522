# CHANGELOG
## [Unreleased]
### Added
- Estructura inicial de la practica

## [0.2.0] - 2026-08-17
### Added
- k3s cluster operativo con Docker
- PostgreSQL desplegado en k8s con PVC (almacenamiento persistente)
- Seeds: 30 productos, 15 clientes con identidad cifrada (pgcrypto)
- Catalog API: CRUD completo de productos
- Customers API: CRUD completo con cifrado/descifrado de identidad
- Orders API: creación de pedidos con cálculo automático de total
- Secrets de Kubernetes para credenciales de BD y llave de cifrado
- Probes (readiness/liveness) y límites de recursos en los 3 microservicios

## [0.3.0] - 2026-08-17
### Added
- Ingress de Kubernetes (Traefik) exponiendo /api/catalog, /api/orders, /api/customers
- Módulo Legado: Apache + PHP + MariaDB (puerto 8080)
- Endpoint /legacy/inventory.php con 20 registros de inventario
- Scripts SQL reproducibles (schema.sql para PostgreSQL y MariaDB)

### Fixed
- Conflicto de puerto 80 entre Apache y Traefik: Apache movido a puerto 8080

## [0.4.0] - 2026-08-17
### Added
- Nginx reverse proxy con TLS autofirmado (certificado self-signed)
- Redirección HTTP (8000) -> HTTPS (443)
- Rutas /api/* -> Ingress K8s, /legacy/* -> Apache
- Compresión gzip habilitada
- Bitácora de la sesión iniciada

### Fixed
- Conflicto de puerto 443 entre Traefik (websecure) y Nginx: removido el puerto websecure del Service de Traefik

## [0.5.0] - 2026-08-17
### Added
- Política de Clasificación de Datos (3 niveles) con matriz de controles
- Threat Model STRIDE con mitigaciones documentadas
- Hardening: UFW activado (puertos 22, 443, 8000 permitidos, resto denegado por defecto)
- Documento de rotación de secretos simulada
