# Bitácora de la sesión — Café Aurora

## Hitos y decisiones técnicas

### 2026-08-17
- VM Ubuntu 22.04 LTS creada en VirtualBox (adaptador NAT + SSH port-forward 2222)
- k3s instalado como orquestador K8s local (más liviano que minikube)
- PostgreSQL desplegado en k8s con PVC (2Gi, almacenamiento persistente)
- Seeds cargados: 30 productos, 15 clientes con identidad cifrada (pgcrypto/pgp_sym_encrypt)
- 3 microservicios Node.js/Express creados y desplegados: Catalog API, Customers API, Orders API
  - Cada uno con readiness/liveness probes, límites de recursos, Secrets de K8s
- Ingress (Traefik) configurado exponiendo /api/catalog, /api/orders, /api/customers
- Módulo legado: Apache + PHP + MariaDB con endpoint /legacy/inventory.php (20 registros)
  - **Incidente**: conflicto de puerto 80 entre Apache y Traefik (svclb-traefik intercepta el puerto a nivel de sistema)
  - **Resolución**: Apache movido a puerto 8080
- Nginx configurado como reverse proxy con TLS autofirmado
  - **Incidente**: Traefik también reservaba el puerto 443 (websecure), bloqueando a Nginx
  - **Resolución**: editado el Service de Traefik (`kubectl edit svc traefik -n kube-system`) para eliminar el puerto websecure/443, dejando ese puerto exclusivamente para Nginx
- Rutas verificadas funcionando: https://localhost/api/* y https://localhost/legacy/*
