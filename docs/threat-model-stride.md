# Threat Model (STRIDE) — Café Aurora S.R.L.

| Categoría STRIDE | Amenaza identificada | Mitigación implementada |
|---|---|---|
| **S**poofing (suplantación) | Un atacante podría hacerse pasar por un cliente o servicio legítimo al llamar a las APIs sin autenticación | En este entorno de examen no hay autenticación de usuario final; recomendación a futuro: JWT/OAuth2 en el Ingress |
| **T**ampering (manipulación) | Modificación de datos en tránsito (ej. cambiar precio en un pedido) | HTTPS/TLS en Nginx evita manipulación en tránsito; validaciones server-side en las APIs antes de escribir en BD |
| **R**epudiation (repudio) | Un usuario podría negar haber creado un pedido | Timestamps automáticos en `orders.fecha`; logs de acceso en Nginx/Apache; próximo paso: logs centralizados vía Loki |
| **I**nformation Disclosure (divulgación) | Exposición de identidad de clientes en la base de datos si es comprometida | Cifrado de identidad con pgcrypto (`pgp_sym_encrypt`); llave gestionada como Secret de K8s, no en código |
| **D**enial of Service (denegación de servicio) | Sobrecarga de peticiones a las APIs o la base de datos | `resources.limits` (CPU/memoria) definidos en cada Deployment de K8s; readiness/liveness probes para auto-recuperación |
| **E**levation of Privilege (elevación de privilegios) | Un contenedor comprometido podría acceder a recursos fuera de su alcance | Namespace dedicado (`cafe-aurora`) aísla los recursos; Secrets separados por función (BD vs cifrado); usuario MariaDB con privilegios limitados a su base de datos específica |

## Hardening básico aplicado

1. **UFW (firewall)**: habilitado, permitiendo solo los puertos necesarios (ver sección siguiente)
2. **Permisos de archivos**: el endpoint PHP (`inventory.php`) pertenece a `www-data:www-data`, sin permisos de escritura para otros usuarios
3. **Rotación de secretos**: documentada en `rotacion-secretos.md` — proceso simulado de cambio de credenciales de PostgreSQL
4. **Principio de menor privilegio**: el usuario `legacy_user` de MariaDB solo tiene permisos sobre `legacy_inventory`, no sobre otras bases de datos
