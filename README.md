# Capstone 5 - Microservices Platform

This repository contains three Node.js microservices and independent Helm charts.

## Services

| Service | Port | Health | Metrics |
|---|---:|---|---|
| User | 3001 | `/health` | `/metrics` |
| Product | 3002 | `/health` | `/metrics` |
| Order | 3003 | `/health` | `/metrics` |

## Helm Releases

Each chart supports `values-dev.yaml` and `values-prod.yaml`, rolling updates, readiness/liveness probes, ConfigMaps, Secrets, Services, namespace RBAC and Ingress templates.

The User Service has an HPA from 2 to 8 replicas using CPU and memory metrics.

## Local Validation

```powershell
helm lint .\helm\user-service
helm lint .\helm\product-service
helm lint .\helm\order-service
```

## Local Deployment

```powershell
helm upgrade --install user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml
helm upgrade --install product-service-staging .\helm\product-service --namespace staging --values .\helm\product-service\values-dev.yaml
helm upgrade --install order-service-staging .\helm\order-service --namespace staging --values .\helm\order-service\values-dev.yaml
```
