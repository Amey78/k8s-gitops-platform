# Three-Minute Demo Walkthrough

## 0:00-0:25 - Repositories and architecture

Show the three GitHub repositories and Mermaid architecture. Explain the separation between workloads, desired deployment state, and node automation.

## 0:25-0:55 - Microservices and charts

Show `/users`, `/products`, `/orders`, `/health`, and `/metrics`. Point to each independent Helm chart, dev/prod values, probes, resource requests/limits and User Service HPA.

## 0:55-1:25 - Kubernetes namespaces

Show the `staging` and `production` namespaces, Deployments, Services, ready pods and HPA. State the real verification results available at demo time; do not claim a running cluster if Kind is stopped.

## 1:25-1:55 - GitOps

Explain that the Root Application watches the GitOps repo and manages six child Applications. Show auto-sync, prune, self-heal, and the path from chart commit to reconciliation. Do not connect this demo to AWS.

## 1:55-2:25 - Monitoring

Show the prepared Prometheus scrape configuration, alert rule, dashboards and secure Slack secret flow. If the stack was not deployed and queried on the current cluster, explain this is prepared configuration rather than live evidence.

## 2:25-3:00 - Infrastructure and close

Show Terraform variables, restricted EKS API CIDR, worker tags and Ansible dynamic inventory. Explain that Terraform was only statically validated; AWS costs and provisioning remain under the account owner's control.
