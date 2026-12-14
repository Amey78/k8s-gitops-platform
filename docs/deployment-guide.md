# Kubernetes Deployment Guide

This guide deploys the three microservices to a local Kind cluster. It does not create AWS resources.

## Prerequisites

Install and start Docker Desktop, then install \`kind\`, \`kubectl\` and Helm. Node.js/npm are optional and are used only for lightweight syntax checks. Run PowerShell from the root of the cloned \`k8s-gitops-platform\` repository.

## 1. Create or start the local cluster

The commands create a Kind cluster named \`capstone5\` when one does not exist. If it exists but its Docker node is stopped, it starts the existing node and refreshes kubeconfig:

\`\`\`powershell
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
\`\`\`

Before continuing, confirm that the current context is \`kind-capstone5\`. Do not use an AWS context for this local exercise.

## 2. Run lightweight source checks

Each service uses only Node.js built-in modules; no \`npm install\` is required:

\`\`\`powershell
npm --prefix .\\services\\user-service test
npm --prefix .\\services\\product-service test
npm --prefix .\\services\\order-service test
\`\`\`

## 3. Build and load the service images

Build each image from its service directory and load it into the Kind node:

\`\`\`powershell
docker build -t user-service:v1 .\\services\\user-service
kind load docker-image user-service:v1 --name capstone5

docker build -t product-service:v1 .\\services\\product-service
kind load docker-image product-service:v1 --name capstone5

docker build -t order-service:v1 .\\services\\order-service
kind load docker-image order-service:v1 --name capstone5
\`\`\`

The image tags match the Helm values, and \`IfNotPresent\` lets Kind use the locally loaded images.

## 4. Create namespaces and deploy all six releases

\`\`\`powershell
kubectl create namespace staging --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace production --dry-run=client -o yaml | kubectl apply -f -

helm upgrade --install user-service-staging .\\helm\\user-service --namespace staging --values .\\helm\\user-service\\values-dev.yaml --wait
helm upgrade --install product-service-staging .\\helm\\product-service --namespace staging --values .\\helm\\product-service\\values-dev.yaml --wait
helm upgrade --install order-service-staging .\\helm\\order-service --namespace staging --values .\\helm\\order-service\\values-dev.yaml --wait

helm upgrade --install user-service-production .\\helm\\user-service --namespace production --values .\\helm\\user-service\\values-prod.yaml --wait
helm upgrade --install product-service-production .\\helm\\product-service --namespace production --values .\\helm\\product-service\\values-prod.yaml --wait
helm upgrade --install order-service-production .\\helm\\order-service --namespace production --values .\\helm\\order-service\\values-prod.yaml --wait
\`\`\`

## 5. Verify deployments and test the APIs

\`\`\`powershell
kubectl get deployments,pods,services,hpa -n staging
kubectl get deployments,pods,services,hpa -n production
kubectl rollout status deployment/user-service-staging -n staging --timeout=120s
kubectl rollout status deployment/product-service-staging -n staging --timeout=120s
kubectl rollout status deployment/order-service-staging -n staging --timeout=120s
\`\`\`

Run each port-forward command in a separate PowerShell window:

\`\`\`powershell
kubectl port-forward -n staging service/user-service-staging 3011:3001
kubectl port-forward -n staging service/product-service-staging 3012:3002
kubectl port-forward -n staging service/order-service-staging 3013:3003
\`\`\`

Test each service:

\`\`\`powershell
curl.exe http://127.0.0.1:3011/health
curl.exe http://127.0.0.1:3011/users
curl.exe http://127.0.0.1:3011/metrics

curl.exe http://127.0.0.1:3012/health
curl.exe http://127.0.0.1:3012/products
curl.exe http://127.0.0.1:3012/metrics

curl.exe http://127.0.0.1:3013/health
curl.exe http://127.0.0.1:3013/orders
curl.exe http://127.0.0.1:3013/metrics
\`\`\`

## 6. Verify Horizontal Pod Autoscaling

Only User Service has an HPA in this project. It targets 70% CPU and 80% memory, with a minimum of 2 and maximum of 8 replicas. The HPA requires Metrics Server.

For a local Kind lab only, install Metrics Server and allow it to use the Kind kubelet's self-signed certificate:

\`\`\`powershell
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl rollout status deployment/metrics-server -n kube-system --timeout=120s
\`\`\`

The \`--kubelet-insecure-tls\` option is a local Kind testing workaround only. Do not use it for production/EKS. Verify metrics:

\`\`\`powershell
kubectl top nodes
kubectl top pods -n staging
kubectl get hpa user-service-staging -n staging
\`\`\`

Without Metrics Server, the HPA object is still created, but current CPU/memory utilization may show \`<unknown>\`. No artificial load is required just to prove the HPA manifest exists.

## ArgoCD

The separate [GitOps repository](https://github.com/Amey78/k8s-gitops-config) contains the AppProject, six Applications and bootstrap instructions. Use either the manual Helm deployment above or the ArgoCD GitOps path; do not bootstrap ArgoCD against an AWS-connected cluster without the account owner's approval. A Git push may automatically sync to the cluster watched by ArgoCD.

## AWS

This guide does not run Terraform or provision AWS. EKS deployment requires a separate owner-approved security and cost review.
