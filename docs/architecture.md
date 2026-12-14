# Platform Architecture

The project is split into three repositories so that application code, deployment configuration and node automation stay separate.

```mermaid
flowchart LR
  Dev[Developer] --> Platform[k8s-gitops-platform]
  Dev --> GitOps[k8s-gitops-config]
  Dev --> AnsibleRepo[k8s-ansible-config]
  Platform --> Registry[Container Registry]
  Registry --> EKS[EKS Cluster]
  GitOps --> Argo[ArgoCD]
  Argo --> Stage[Staging]
  Argo --> Prod[Production]
  Terraform[Terraform] --> EKS
  AnsibleRepo --> Ansible[Ansible]
  Ansible --> Nodes[Worker Nodes]
  Nodes --> NodeExp[Node Exporter]
  Stage --> Prom[Prometheus]
  Prod --> Prom
  NodeExp --> Prom
  Prom --> Grafana[Grafana]
  Prom --> Alert[AlertManager]
  Alert --> Slack[Slack]
```

## Main components

- **Microservices:** User, Product and Order services expose health, API and metrics endpoints.
- **Docker:** Each service has its own Dockerfile and image.
- **Helm:** Three independent charts manage deployments and services. User Service includes CPU/memory autoscaling from 2 to 8 replicas.
- **Terraform:** Creates the EKS cluster, VPC and managed worker group.
- **Ansible:** Uses AWS EC2 dynamic inventory to configure worker nodes and Node Exporter. It also renders Prometheus and AlertManager configuration.
- **ArgoCD:** Watches the GitOps repository and manages six Applications across staging and production.
- **Monitoring:** Prometheus scrapes service and node metrics. Grafana displays dashboards and AlertManager sends configured alerts to Slack.

## Deployment order

1. Create the EKS infrastructure with Terraform after reviewing the AWS plan and costs.
2. Publish the service images to a registry that the EKS workers can access.
3. Configure the worker nodes with Ansible.
4. Install ArgoCD and apply the Root Application.
5. ArgoCD deploys the three services to staging and production.
6. Install the monitoring stack and verify its targets, dashboards and alert route.

The local Kind workflow can be used to build and test the services and charts before an EKS deployment.
