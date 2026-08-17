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
