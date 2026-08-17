# Política de Clasificación de Datos — Café Aurora S.R.L.

## Niveles de clasificación

### Nivel 1 — Público
Datos sin riesgo si se exponen públicamente.
- Catálogo de productos (nombre, precio, descripción)
- Inventario legado (existencias, ubicación de bodega)

**Controles:** ninguno especial; expuestos vía API sin autenticación en este entorno de examen.

### Nivel 2 — Interno / Confidencial
Datos operativos de la empresa, no destinados al público general pero sin ser datos personales sensibles.
- Pedidos (orders): totales, fechas, items comprados
- Métricas de sistema (Prometheus/Grafana), logs (Loki)

**Controles:** acceso restringido a la red interna (namespace de K8s); sin exposición directa a internet; Secrets de K8s para credenciales de conexión.

### Nivel 3 — Restringido / Dato personal sensible
Datos que identifican a una persona física y cuya exposición representa riesgo legal y de privacidad.
- Número de identidad de clientes (cédula)
- Email y nombre completo del cliente (dato personal, aunque de menor sensibilidad que la identidad)

**Controles:**
- Cifrado en reposo mediante `pgp_sym_encrypt` (pgcrypto) — la identidad NUNCA se almacena en texto claro en la base de datos
- La llave de cifrado se gestiona como Kubernetes Secret (`crypto-secret`), nunca hardcodeada en el código fuente
- Descifrado solo en tiempo de ejecución, dentro de la API (Customers API), para visualización autorizada
- Acceso a la base de datos restringido por credenciales (Secret `postgres-secret`)
- Comunicación cifrada en tránsito (HTTPS vía Nginx con TLS)

## Matriz mínima de controles

| Nivel | Dato | Cifrado en reposo | Cifrado en tránsito | Control de acceso |
|---|---|---|---|---|
| 1 - Público | Catálogo, inventario legado | No | HTTPS (Nginx) | Ninguno |
| 2 - Interno | Pedidos, métricas, logs | No | HTTPS / red interna K8s | Namespace K8s |
| 3 - Restringido | Identidad, email, nombre cliente | Sí (pgcrypto) | HTTPS (Nginx) | Secret K8s + descifrado solo en API |
