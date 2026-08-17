# Rotación de Secretos — Simulación

## Proceso de rotación de credenciales de PostgreSQL

1. Generar nueva contraseña segura
2. Actualizar el Secret de Kubernetes:
```bash
   kubectl create secret generic postgres-secret \
     --namespace=cafe-aurora \
     --from-literal=POSTGRES_USER=aurora_admin \
     --from-literal=POSTGRES_PASSWORD=<NUEVA_PASSWORD> \
     --from-literal=POSTGRES_DB=cafeaurora \
     --dry-run=client -o yaml | kubectl apply -f -
```
3. Actualizar la contraseña real en PostgreSQL (dentro del pod):
```bash
   kubectl exec -it -n cafe-aurora deploy/postgres -- psql -U aurora_admin -d cafeaurora \
     -c "ALTER USER aurora_admin WITH PASSWORD '<NUEVA_PASSWORD>';"
```
4. Reiniciar los deployments que consumen el Secret para que tomen el nuevo valor:
```bash
   kubectl rollout restart deployment catalog-api customers-api orders-api -n cafe-aurora
```
5. Verificar que los pods vuelven a `Running` y las APIs responden correctamente (`/healthz`)

## Frecuencia recomendada
- Credenciales de base de datos: cada 90 días, o inmediatamente ante sospecha de compromiso
- Llave de cifrado de identidad (`crypto-secret`): rotación más compleja, requiere re-cifrar todos los registros existentes con la nueva llave antes de eliminar la anterior
