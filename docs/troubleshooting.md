# Troubleshooting

## Pods are Pending

- Inspect `kubectl describe pod -n <namespace> <pod>`.
- Check node capacity with `kubectl describe node`.
- On the 8 GB laptop, avoid running ArgoCD and the full monitoring stack together with all application replicas.
- Check requested resources against available memory/CPU; do not remove unrelated containers or volumes to free resources.

## Pods are CrashLoopBackOff

- Read `kubectl logs -n <namespace> <pod> --previous`.
- Confirm the image exists on the Kind node and the chart uses `imagePullPolicy: IfNotPresent`.
- Check `/health` probe port/path matches the service's configured port.

## Service has no endpoints

- Compare the Service selector with the pod labels: `kubectl get service,endpoints,pods -n <namespace>`.
- Check pod readiness and container port.

## HPA shows `<unknown>`

- Confirm Metrics Server is Ready: `kubectl get deployment metrics-server -n kube-system`.
- Test `kubectl top nodes` and `kubectl top pods -n staging`.
- Verify CPU and memory requests exist on the target containers.

## Helm rendering fails

- Run `helm lint .\helm\<service>`.
- Render the release with `helm template <release> .\helm\<service> -n staging -f .\helm\<service>\values-dev.yaml`.
- When Ingress is enabled, set a non-empty `ingress.host`; the chart validates this value.

## Prometheus target is Down

- Check DNS, Service name and target port.
- Request `/metrics` from inside the cluster or via `kubectl port-forward`.
- Verify the Prometheus config is loaded and that Node Exporter port 9100 is reachable from Prometheus.
- The Node.js services expose counters; CPU/memory and restart metrics come from Kubernetes/cAdvisor and kube-state-metrics sources.

## ArgoCD shows OutOfSync or Missing

- Confirm ArgoCD can clone both repositories and the Application's `targetRevision`, chart path and values file exist.
- Verify the AppProject source repository, destination namespace and resource allowlists.
- Root Application bootstrap is separate from merely committing Application YAML.
- If an AWS-connected instance is involved, do not sync until the account owner has reviewed the target and cost.

## Terraform validation fails

- Run `terraform fmt` then `terraform validate` in `terraform\`.
- Use `terraform init -backend=false` after changing module/provider requirements.
- Do not use a committed tfvars or state file to work around missing AWS credentials.
