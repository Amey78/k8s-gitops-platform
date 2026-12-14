# Capstone 5 - Microservices and Platform Infrastructure

This repository contains three Node.js microservices, their Helm charts, and the Terraform configuration for the EKS platform.

## Clone and run locally

```powershell
git clone https://github.com/Amey78/k8s-gitops-platform.git
cd k8s-gitops-platform
```

Follow [docs/deployment-guide.md](docs/deployment-guide.md) for the complete Kind workflow: source checks, Docker image builds, loading images, six Helm releases, API verification and HPA setup.

## Microservices

| Service | Port | API | Health | Prometheus metrics |
|---|---:|---|---|---|
| User Service | 3001 | /users | /health | /metrics |
| Product Service | 3002 | /products | /health | /metrics |
| Order Service | 3003 | /orders | /health | /metrics |

The services use Node.js built-in HTTP modules and in-memory sample data. They have no external npm dependencies. Each exposes http_requests_total and http_errors_total in Prometheus text format.

## Helm

Independent charts are provided in helm/user-service, helm/product-service, and helm/order-service. Each chart creates a Deployment, ClusterIP Service and ConfigMap, with health probes, resource requests/limits and a rolling-update strategy. User Service also has a CPU/memory HPA (minimum 2, maximum 8 replicas).

The User Service HPA requires a working Metrics Server. Its values are set in helm/user-service/values.yaml.

Run from this repository root:

```powershell
helm lint .\helm\user-service
helm lint .\helm\product-service
helm lint .\helm\order-service
helm template user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml
```

## Terraform and EKS

The terraform/ directory defines the VPC, EKS cluster and managed worker node group in ap-south-1. It includes a restricted public API CIDR and requires IMDSv2 for worker nodes. The default endpoint CIDR is a loopback-only placeholder; replace it with the administrator's current public IP before any approved deployment.

The current image repositories (user-service, product-service and order-service) are intended for local Kind image loading. This repository does not create ECR repositories or publish images. Before an EKS workload rollout, publish each image to a registry accessible by the EKS nodes and update the corresponding Helm image.repository values.

Terraform validation does not create AWS resources. Do not run terraform apply without the AWS account owner reviewing the complete plan and recurring costs. EKS control-plane, EC2, NAT Gateway, public IPv4, storage, load balancer and data-transfer charges may apply. See [terraform/README.md](terraform/README.md).

## Related repositories

- [ArgoCD and monitoring configuration](https://github.com/Amey78/k8s-gitops-config)
- [Ansible worker configuration](https://github.com/Amey78/k8s-ansible-config)

## Required documentation

- [Platform architecture](docs/architecture.md)
- [Deployment guide](docs/deployment-guide.md)
- [GitOps workflow](https://github.com/Amey78/k8s-gitops-config/blob/main/docs/gitops-workflow.md)
- [Monitoring runbook](https://github.com/Amey78/k8s-gitops-config/blob/main/docs/monitoring-guide.md)

## Validation status

Helm charts and Terraform configuration previously passed local static validation. A previous local Kind run verified service health, metrics exposition and User Service HPA CPU/memory metrics. The local Kind cluster is currently stopped. AWS resources have not been provisioned, and the complete Prometheus/Grafana/AlertManager stack was not verified as healthy. Do not treat configuration files as proof of a live AWS or monitoring deployment.
