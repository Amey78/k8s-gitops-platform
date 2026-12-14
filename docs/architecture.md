# Platform Architecture

## Intended deployment architecture

```mermaid
flowchart LR
  Engineer[Developer / reviewer] -->|service and Helm changes| Platform[k8s-gitops-platform]
  Engineer -->|Application and monitoring changes| Config[k8s-gitops-config]
  Engineer -->|node automation changes| AnsibleRepo[k8s-ansible-config]
  Platform -->|publish container images before EKS rollout| Registry[Container registry]
  Registry -->|image pulls| EKS[EKS worker nodes]
  Config -->|Root Application watches argocd/| Argo[ArgoCD]
  Argo -->|syncs chart revisions| Stage[staging namespace]
  Argo -->|syncs chart revisions| Prod[production namespace]
  Terraform[Terraform] -->|VPC and EKS| EKS
  AnsibleRepo -->|AWS EC2 dynamic inventory| Ansible[Ansible controller]
  Ansible -->|containerd and Node Exporter| EKS
  Stage -->|/metrics| Prom[Prometheus]
  Prod -->|/metrics| Prom
  EKS -->|kube-state-metrics and node metrics| Prom
  Prom --> Grafana[Grafana dashboards]
  Prom --> Alerts[AlertManager]
  Alerts -->|private webhook secret| Slack[Slack channel]
```

## Deployment flow

1. Terraform provisions networking and EKS only after the AWS account owner reviews and approves estimated costs.
2. EKS managed nodes use Amazon Linux 2023 and receive the Project=Capstone5 and Role=worker instance tags.
3. Before an EKS workload rollout, publish all three service images to a registry accessible by the worker nodes and set the Helm image.repository values to those registry paths. The current repositories do not create ECR repositories or automate image publishing.
4. Ansible dynamic inventory discovers only running tagged workers and configures Node Exporter and base host settings.
5. The GitOps repository's Root Application manages the AppProject and six service Applications.
6. Each Application deploys a service Helm chart from the platform repository to one namespace/environment.
7. Monitoring configuration is prepared separately in the GitOps repository; it is not considered deployed until its Helm release, targets and dashboards are verified.

## What has been tested

Local Kind previously ran all six Helm releases, and live service health, Prometheus exposition and HPA CPU/memory data were observed. On the latest audit, the Kind context remained configured but its local API endpoint was unavailable. AWS, ArgoCD sync, and the full monitoring stack have not been verified as currently running.
