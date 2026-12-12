# Final Submission Checklist

## Required deliverables

- [x] Three service source trees and individual Helm charts.
- [x] Dev and production values, resource settings and User Service HPA.
- [x] Kubernetes Deployment, Service, ConfigMap, Secret template, Ingress template, probes, rolling-update settings and namespace RBAC.
- [x] Terraform EKS/VPC/managed worker source and outputs.
- [x] Ansible roles, AWS Dynamic Inventory and secure runtime Slack handling.
- [x] ArgoCD project, six Applications and Root Application manifests.
- [x] Architecture, GitOps, Ansible, Terraform, deployment and monitoring guides.
- [x] Troubleshooting, viva notes, demo script and this checklist.
- [ ] Review and merge the [platform security branch](https://github.com/Amey78/k8s-gitops-platform/tree/security-hardening) and [GitOps security branch](https://github.com/Amey78/k8s-gitops-config/tree/security-hardening) for empty-by-default chart Secrets, least-privilege workload Roles and AppProject allowlists. They are intentionally not merged to `main` because a remote ArgoCD sync path cannot be ruled out from this local environment.

## GitHub repositories

- [k8s-gitops-platform](https://github.com/Amey78/k8s-gitops-platform)
- [k8s-gitops-config](https://github.com/Amey78/k8s-gitops-config)
- [k8s-ansible-config](https://github.com/Amey78/k8s-ansible-config)

## Evidence to capture before submitting

- [ ] `helm lint` succeeds for all three charts.
- [ ] `terraform fmt -check`, `terraform init -backend=false`, `terraform validate`.
- [ ] Ansible syntax-check and list-tasks output.
- [ ] Kind `kubectl get pods` showing ready service pods and HPA metrics.
- [ ] `/health` and `/metrics` response.
- [ ] ArgoCD child Application sync and self-heal test.
- [ ] Prometheus targets UP (including worker Node Exporter), dashboards populated, and alert delivery verified.
- [ ] Controlled rolling-update request test before claiming zero downtime.
- [ ] Record and review the three-minute walkthrough.

## AWS owner tasks

- [ ] Estimate EKS, EC2, NAT Gateway, load balancer, IPv4, storage and data-transfer charges.
- [ ] Provide a narrow public API endpoint CIDR in a local ignored tfvars file.
- [ ] Review Terraform plan and approve any provisioning personally.
- [ ] Configure `kubectl`, then validate tags and run Ansible only against intended workers.
- [ ] Provide Slack and Grafana credentials through secure runtime channels.

AWS provisioning and live monitoring evidence are not checked off by static configuration.
