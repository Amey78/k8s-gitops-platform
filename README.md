# Capstone 5 - Microservices and Platform Infrastructure

This repository contains the three Node.js microservices, their Helm charts, and the reviewed Terraform configuration for the EKS platform.

## Platform components

| Service | Port | API | Health | Prometheus metrics |
|---|---:|---|---|---|
| User Service | 3001 | `/users` | `/health` | `/metrics` |
| Product Service | 3002 | `/products` | `/health` | `/metrics` |
| Order Service | 3003 | `/orders` | `/health` | `/metrics` |

Services use Node.js built-in HTTP modules, in-memory sample records, and counters for total HTTP requests and errors. The counters are Prometheus text format; each metric includes `HELP` and `TYPE` declarations.

## Helm charts

`helm/user-service`, `helm/product-service`, and `helm/order-service` are independent charts. Each includes development and production values and templates for:

- Deployment, ClusterIP Service and optional Ingress.
- HTTP readiness and liveness probes for `/health`.
- Rolling updates (`maxUnavailable: 0`, `maxSurge: 1`).
- Resource requests and limits.
- ConfigMap and Secret resources.
- ServiceAccount, Role and RoleBinding.

User Service has an HPA targeting CPU and memory, with 2 minimum and 8 maximum replicas. A cluster needs working Metrics Server metrics for HPA to calculate utilization. Ingress resources are disabled by default; enabling them requires an Ingress controller and a host value.

The current `main` chart Secret contains a clearly fake sample value. The [security-hardening branch](https://github.com/Amey78/k8s-gitops-platform/tree/security-hardening) removes it and makes default Secret data empty. Never replace the sample with a real credential in Git; provision sensitive values through an approved secret manager or out-of-band workflow.

The current `main` chart Roles still allow `get`/`list` on ConfigMaps and Secrets. A least-privilege update with empty Role rules is prepared on the [security-hardening branch](https://github.com/Amey78/k8s-gitops-platform/tree/security-hardening). Review and merge it only after confirming that no AWS-connected ArgoCD instance will automatically sync it without approval.

## Local validation

From this repository root in PowerShell:

```powershell
helm lint .\helm\user-service
helm lint .\helm\product-service
helm lint .\helm\order-service
helm template user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml
```

Terraform checks from `terraform\`:

```powershell
terraform fmt -check
terraform init -backend=false
terraform validate
```

These Terraform commands do not provision resources. **Do not run `terraform apply` without the AWS account owner reviewing cost, security and the plan.**

## Local Kind deployment

Prerequisites: Docker Desktop running, a `kind-capstone5` context, the three images available in Kind, Metrics Server installed for HPA, and `staging`/`production` namespaces.

```powershell
$root = (Get-Location).Path
kubectl config use-context kind-capstone5
helm upgrade --install user-service-staging .\helm\user-service --namespace staging --values .\helm\user-service\values-dev.yaml --wait
helm upgrade --install product-service-staging .\helm\product-service --namespace staging --values .\helm\product-service\values-dev.yaml --wait
helm upgrade --install order-service-staging .\helm\order-service --namespace staging --values .\helm\order-service\values-dev.yaml --wait
```

Use the corresponding `values-prod.yaml` and the `production` namespace for production-value validation. Exact commands, checks and limitations are in [docs/deployment-guide.md](docs/deployment-guide.md).

## Terraform

The packaged Terraform configuration is in [`terraform/`](terraform/). It defines an `ap-south-1` EKS cluster, a VPC, managed Amazon Linux 2023 worker nodes, provider-managed IAM roles/policies and module-managed security groups. It tags worker instances `Project=Capstone5` and `Role=worker` for the Ansible dynamic inventory.

The EKS public API endpoint is limited by an explicit CIDR variable and rejects unrestricted IPv4/IPv6 ranges. The default loopback CIDR is a safe placeholder; replace it with the administrator's current public IP `/32` in an ignored local tfvars file before any owner-run deployment. The state backend is local by default and state files are excluded from Git.

See [terraform/README.md](terraform/README.md) for security decisions, state handling, cost components and owner-run steps. No AWS resources have been created by this project work.

## Related repositories and documentation

- [GitOps configuration](https://github.com/Amey78/k8s-gitops-config): ArgoCD Applications, AppProject and monitoring configuration.
- [Ansible configuration](https://github.com/Amey78/k8s-ansible-config): worker setup, Node Exporter, AWS Dynamic Inventory and generated monitoring configuration.
- [Platform architecture](docs/architecture.md)
- [GitOps workflow](https://github.com/Amey78/k8s-gitops-config/blob/main/docs/gitops-workflow.md)
- [Monitoring guide](https://github.com/Amey78/k8s-gitops-config/tree/main/monitoring)
- [Troubleshooting](docs/troubleshooting.md)
- [Security audit summary](docs/security-audit.md)
- [Viva preparation](docs/viva-notes.md)
- [Three-minute demo](docs/demo-script.md)

## Current validation status

The Helm charts and Terraform configuration have passed local static validation. A previous local Kind run verified service readiness, metrics exposition and live CPU/memory HPA values. The local cluster is not currently responding, and the full Prometheus/Grafana stack and ArgoCD sync have not been verified as running in this environment. AWS deployment remains an owner-controlled step.
