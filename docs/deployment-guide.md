# Kubernetes Deployment Guide

These steps deploy the three services to a local Kind cluster. Run PowerShell from the root of the cloned platform repository.

## 1. Clone the repository

```powershell
git clone https://github.com/Amey78/k8s-gitops-platform.git
cd k8s-gitops-platform
```

## 2. Create or start the Kind cluster

Check existing clusters:

```powershell
kind get clusters
```

Create the cluster when it does not exist:

```powershell
kind create cluster --name capstone5 --wait 60s
```

When the capstone5 cluster already exists but its Docker node is stopped, start it and refresh kubeconfig:

```powershell
docker start capstone5-control-plane
kind export kubeconfig --name capstone5
```

Select the local context and check the node:

```powershell
kubectl config use-context kind-capstone5
kubectl config current-context
kubectl get nodes
```

## 3. Check the service code

The services use built-in Node.js modules, so npm install is not required.

```powershell
npm --prefix .\services\user-service test
npm --prefix .\services\product-service test
npm --prefix .\services\order-service test
```

## 4. Build and load the images

```powershell
docker build -t user-service:v1 .\services\user-service
kind load docker-image user-service:v1 --name capstone5

docker build -t product-service:v1 .\services\product-service
kind load docker-image product-service:v1 --name capstone5

docker build -t order-service:v1 .\services\order-service
kind load docker-image order-service:v1 --name capstone5
```

The image tags match the Helm values files.

## 5. Deploy the six Helm releases

Use this manual Helm path when testing Helm directly. When testing ArgoCD, follow the GitOps repository instructions instead and do not install these same releases manually.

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

## 6. Check the deployments

```powershell
kubectl get deployments,pods,services,hpa -n staging
kubectl get deployments,pods,services,hpa -n production

kubectl rollout status deployment/user-service-staging -n staging --timeout=120s
kubectl rollout status deployment/product-service-staging -n staging --timeout=120s
kubectl rollout status deployment/order-service-staging -n staging --timeout=120s
```

## 7. Test the APIs

Run each port-forward command in a separate PowerShell window:

```powershell
kubectl port-forward -n staging service/user-service-staging 3011:3001
kubectl port-forward -n staging service/product-service-staging 3012:3002
kubectl port-forward -n staging service/order-service-staging 3013:3003
```

Test the endpoints:

```powershell
curl.exe http://127.0.0.1:3011/health
curl.exe http://127.0.0.1:3011/users
curl.exe http://127.0.0.1:3011/metrics

curl.exe http://127.0.0.1:3012/health
curl.exe http://127.0.0.1:3012/products
curl.exe http://127.0.0.1:3012/metrics

curl.exe http://127.0.0.1:3013/health
curl.exe http://127.0.0.1:3013/orders
curl.exe http://127.0.0.1:3013/metrics
```

## 8. Check the HPA

User Service HPA targets 70% CPU and 80% memory, with a minimum of 2 and maximum of 8 replicas. Install Metrics Server for local Kind metrics:

```powershell
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl rollout status deployment/metrics-server -n kube-system --timeout=120s
```

The insecure TLS option is only a local Kind workaround. Do not use it for EKS.

```powershell
kubectl top nodes
kubectl top pods -n staging
kubectl get hpa user-service-staging -n staging
```

## EKS deployment

The local image names must be replaced with registry URIs before EKS deployment. Publish all three images to a registry accessible by the worker nodes, then update image.repository in each chart. Review the Terraform plan and AWS costs before creating infrastructure.
