# Capstone 5 - Microservices and Platform Infrastructure

I built three small Node.js services and created a separate Helm chart for each one. This repository also contains the Terraform configuration for the EKS platform.

## Services

| Service | Port | Endpoints |
|---|---:|---|
| User Service | 3001 | /users, /health, /metrics |
| Product Service | 3002 | /products, /health, /metrics |
| Order Service | 3003 | /orders, /health, /metrics |

The services use Node.js built-in HTTP modules and sample in-memory data. No external npm packages are required. Each service exports request and error counters in Prometheus format.

## Helm charts

The charts are in helm/user-service, helm/product-service and helm/order-service. Each chart contains a Deployment, ClusterIP Service and ConfigMap. Deployments include health probes, resource requests/limits and a rolling-update strategy.

User Service has an HPA configured for CPU and memory utilization. Its minimum is 2 replicas and maximum is 8. Metrics Server is required for live HPA metrics.

## Quick checks

Run from this repository root:

```powershell
npm --prefix .\services\user-service test
npm --prefix .\services\product-service test
npm --prefix .\services\order-service test

helm lint .\helm\user-service
helm lint .\helm\product-service
helm lint .\helm\order-service
```

For the complete local deployment, image build/load commands and API checks, follow [docs/deployment-guide.md](docs/deployment-guide.md).

## Terraform and EKS

The terraform/ directory defines a VPC, an EKS cluster in ap-south-1 and an Amazon Linux 2023 managed worker group. Worker instances are tagged for the Ansible dynamic inventory. The EKS API endpoint is restricted by a CIDR variable and the worker nodes require IMDSv2.

The charts currently use local image names for Kind. Before deploying to EKS, publish the three images to a registry accessible by the worker nodes and update image.repository in each chart. This repository does not create ECR repositories or publish images.

Terraform commands for formatting and validation are in [terraform/README.md](terraform/README.md). Creating EKS, EC2 and a NAT Gateway incurs AWS charges, so review the plan and estimated costs before deployment.

## Related repositories

- [ArgoCD and monitoring](https://github.com/Amey78/k8s-gitops-config)
- [Ansible worker configuration](https://github.com/Amey78/k8s-ansible-config)

## Project documentation

- [Architecture](docs/architecture.md)
- [Deployment guide](docs/deployment-guide.md)
- [GitOps workflow](https://github.com/Amey78/k8s-gitops-config/blob/main/docs/gitops-workflow.md)
- [Monitoring runbook](https://github.com/Amey78/k8s-gitops-config/blob/main/docs/monitoring-guide.md)
