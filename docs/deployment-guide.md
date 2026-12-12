# Kubernetes Deployment Guide

This guide covers a lightweight local Kind validation. The AWS EKS deployment is a separate, owner-approved operation; it is not executed by these commands.

## Preconditions

- Docker Desktop is running and has enough memory for Kind and workloads.
- `kubectl`, `kind` and `helm` are installed.
- Context is the intended local Kind cluster: `kubectl config current-context`.
- The existing service images are loaded into the Kind node.
- Metrics Server is installed if the User Service HPA is expected to report utilization.

Never continue if the current context is an AWS cluster you did not intend to deploy to.

## Deploy staging releases

Run in PowerShell from the `k8s-gitops-platform` directory:

```powershell
kubectl config use-context kind-capstone5
kubectl create namespace staging --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace production --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml --wait
helm upgrade --install product-service-staging .\helm\product-service --namespace staging --values .\helm\product-service\values-dev.yaml --wait
helm upgrade --install order-service-staging .\helm\order-service --namespace staging --values .\helm\order-service\values-dev.yaml --wait
```

For production-value testing, use each chart's `values-prod.yaml` and the `production` namespace. The local demo uses these namespaces only; it is not an AWS production environment.

## Verify resources and application

```powershell
kubectl get deployments,pods,services,hpa -n staging
kubectl get deployments,pods,services,hpa -n production
kubectl rollout status deployment/user-service-staging -n staging --timeout=120s
kubectl port-forward -n staging service/user-service-staging 3011:3001
```

In another PowerShell window:

```powershell
curl.exe http://127.0.0.1:3011/health
curl.exe http://127.0.0.1:3011/metrics
```

Expected: `healthy` JSON, plus `http_requests_total` and `http_errors_total` with Prometheus `HELP`/`TYPE` metadata.

## Scaling and rollout behavior

Metrics Server must be healthy before HPA has current values:

```powershell
kubectl top pods -n staging
kubectl get hpa user-service-staging -n staging
```

The User HPA targets CPU and memory and has a range of 2-8 replicas. On a constrained laptop, do not generate heavy load just to force scale-out. A configured rolling-update strategy is not itself proof of zero downtime. Prove service continuity with a controlled request loop while updating an image and observing readiness; record the result before claiming zero downtime.

## Ingress, ConfigMap, Secret and RBAC

Ingress is disabled by default; enabling it requires a working Ingress controller and a per-service hostname. ConfigMaps contain non-sensitive environment settings. The Secret objects are empty by default and do not contain real credentials. Chart ServiceAccounts are bound to namespace Roles with no API permissions because the services do not call the Kubernetes API.

## ArgoCD path

For GitOps, follow the GitOps repository's bootstrap guide. Applying `argocd/root-application.yaml` to an ArgoCD instance creates a continuously watched deployment path. Verify the destination cluster before bootstrapping; never test this against an AWS ArgoCD instance without the AWS owner's approval.
