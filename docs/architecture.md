# Platform Architecture

## Intended deployment architecture

```mermaid
flowchart LR
  Engineer[Developer / reviewer] -->|Helm and service commit| Platform[k8s-gitops-platform]
  Engineer -->|Application and monitoring config commit| Config[k8s-gitops-config]
  Engineer -->|Node automation commit| AnsibleRepo[k8s-ansible-config]
  Config -->|Root Application watches argocd/| Argo[ArgoCD]
  Argo -->|syncs chart revisions| Stage[staging namespace]
  Argo -->|syncs chart revisions| Prod[production namespace]
  Terraform[Terraform] -->|VPC, EKS, managed nodes| EKS[EKS cluster]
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
2. EKS managed nodes use Amazon Linux 2023 and receive the `Project=Capstone5` and `Role=worker` instance tags.
3. Ansible dynamic inventory discovers only running tagged workers and configures Node Exporter and base host settings.
4. The GitOps repository's Root Application manages the project and six service Applications.
5. Each Application deploys a service Helm chart from the platform repository to one namespace/environment.
6. Monitoring configuration is prepared separately in the GitOps repository; it is not considered deployed until its Helm release, targets and dashboards are verified.

## What has been tested

Local Kind previously ran all six Helm releases, and live service health, Prometheus exposition and HPA CPU/memory data were observed. On the latest audit, the Kind context remained configured but its local API endpoint was unavailable. AWS, ArgoCD sync, and the full monitoring stack have not been verified as currently running.
