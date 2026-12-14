# Kubernetes Deployment Guide

This guide deploys the three services to a local Kind cluster. It does not create AWS resources.

## Prerequisites

Install and start Docker Desktop, then install `kind`, `kubectl` and Helm. Run PowerShell from the root of the cloned `k8s-gitops-platform` repository.

## 1. Create or select the local cluster

The commands reuse a Kind cluster named `capstone5` when it already exists:

```powershell
$clusters = kind get clusters
if ($clusters -notcontains "capstone5") {
    kind create cluster --name capstone5 --wait 60s
} else {
    $running = docker inspect -f '{{.State.Running}}' capstone5-control-plane 2>$null
    if ($running -ne "true") {
        docker start capstone5-control-plane
    }
    kind export kubeconfig --name capstone5
}
kubectl config use-context kind-capstone5
kubectl get nodes
```

Check that the current context is `kind-capstone5` before continuing. Do not deploy to an AWS context by mistake.

## 2. Build and load the service images

Build each image from its service directory and load it into the Kind node:

```powershell
docker build -t user-service:v1 .\services\user-service
kind load docker-image user-service:v1 --name capstone5

docker build -t product-service:v1 .\services\product-service
kind load docker-image product-service:v1 --name capstone5

docker build -t order-service:v1 .\services\order-service
kind load docker-image order-service:v1 --name capstone5
```

The images use the matching `v1` tags from the Helm values and `IfNotPresent` pull policy.

## 3. Create namespaces and deploy all six releases

```powershell
kubectl create namespace staging --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace production --dry-run=client -o yaml | kubectl apply -f -

helm upgrade --install user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml --wait
helm upgrade --install product-service-staging .\helm\product-service --namespace staging --values .\helm\product-service\values-dev.yaml --wait
helm upgrade --install order-service-staging .\helm\order-service --namespace staging --values .\helm\order-service\values-dev.yaml --wait

helm upgrade --install user-service-production .\helm\user-service --namespace production --values .\helm\user-service\values-prod.yaml --wait
helm upgrade --install product-service-production .\helm\product-service --namespace production --values .\helm\product-service\values-prod.yaml --wait
helm upgrade --install order-service-production .\helm\order-service --namespace production --values .\helm\order-service\values-prod.yaml --wait
```

## 4. Verify deployments and services

```powershell
kubectl get deployments,pods,services,hpa -n staging
kubectl get deployments,pods,services,hpa -n production
kubectl rollout status deployment/user-service-staging -n staging --timeout=120s
kubectl rollout status deployment/product-service-staging -n staging --timeout=120s
kubectl rollout status deployment/order-service-staging -n staging --timeout=120s
```

Test the User Service from another PowerShell window:

```powershell
kubectl port-forward -n staging service/user-service-staging 3011:3001
```

Then:

```powershell
curl.exe http://127.0.0.1:3011/health
curl.exe http://127.0.0.1:3011/users
curl.exe http://127.0.0.1:3011/metrics
```

Repeat port-forwarding on ports 3012 and 3013 for the Product and Order services, using their matching Service names and target ports.

## 5. HPA verification

User Service HPA targets 70% CPU and 80% memory, with a minimum of 2 and maximum of 8 replicas. Metrics Server must be installed and healthy before utilization values appear:

```powershell
kubectl top nodes
kubectl top pods -n staging
kubectl get hpa user-service-staging -n staging
```

Without Metrics Server, the HPA object can exist while its current metrics show `<unknown>`. Do not generate heavy test load on a resource-constrained laptop.

## ArgoCD

The separate [GitOps repository](https://github.com/Amey78/k8s-gitops-config) contains the AppProject, six Applications and bootstrap instructions. Apply the AppProject and Root Application only to the intended ArgoCD cluster. A Git push can trigger automatic sync, so verify the target context before bootstrapping.

## AWS

This guide does not run Terraform or provision AWS. EKS deployment requires a separate owner-approved cost and security review.
