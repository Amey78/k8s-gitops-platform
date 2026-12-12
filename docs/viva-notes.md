# Viva Preparation Notes

## 1. What is the project?

It is a small platform engineering example that runs three independently packaged Node.js services on Kubernetes. Terraform describes the cloud infrastructure, Ansible configures EC2 worker nodes, Helm packages workloads, ArgoCD reconciles Git state, and Prometheus/Grafana/AlertManager provide the intended monitoring path.

## 2. Why separate the repositories?

- `k8s-gitops-platform` owns application code, container build contexts and reusable Helm charts.
- `k8s-gitops-config` owns which chart revision and values each environment deploys.
- `k8s-ansible-config` owns worker configuration and generated monitoring configuration.

Separating desired application state from deployment definitions makes changes reviewable and traceable.

## 3. How does a Helm release work?

A chart template combines a shared manifest with values. Each service has a Deployment and Service; readiness tells Kubernetes when a pod can receive traffic, liveness detects a stuck process, and rolling update settings replace ready pods gradually. User Service HPA requests CPU/memory observations from Metrics Server.

## 4. What is App-of-Apps?

ArgoCD does not watch a repository merely because Application files exist in it. A Root Application points at the GitOps repository's `argocd/` directory, then manages the AppProject and child Applications. Automated sync, pruning and self-healing make Git the source of truth.

## 5. What does Ansible do?

AWS EC2 dynamic inventory filters running worker instances by project/role tags. The playbook applies host tasks with privilege escalation; local Prometheus and AlertManager templates are delegated back to the controller without root privileges. Slack is passed at runtime and never committed.

## 6. How do the metrics work?

Each Node service exports request and error counters at `/metrics`. Prometheus scrapes those endpoints. Kubernetes CPU/memory metrics need the metrics API; pod restart counts need kube-state-metrics. Grafana queries Prometheus, while AlertManager routes firing alerts to Slack using a Kubernetes Secret.

## 7. What security choices are present?

- EKS API public CIDRs are restricted and deny `0.0.0.0/0`/`::/0`.
- Worker instances require IMDSv2.
- IAM roles and security groups are created by upstream Terraform modules; no custom wildcard IAM permissions are added.
- Workload Roles have no permissions because the services do not query Kubernetes.
- No real Slack or Grafana credentials are in Git.

## 8. What is not yet demonstrated?

The local Kind API was unavailable at the final audit. Previously, workload rollout, service health, metrics exposition and live HPA values were observed. Full monitoring installation, ArgoCD live sync, sustained zero-downtime rollout, AWS deployment and Slack delivery still require their respective runtime dependencies and evidence. Do not present configuration as a completed live deployment.
