# EKS Terraform

This directory contains the Terraform configuration for the VPC, EKS cluster and managed worker group in ap-south-1.

## Resources

- EKS cluster running Kubernetes 1.37.
- VPC with public and private subnets across two Availability Zones.
- One NAT Gateway for private worker-node internet access.
- Amazon Linux 2023 worker group using t3.medium instances.
- IAM roles and security groups managed by the upstream EKS/VPC modules.
- EC2 tags Project=Capstone5 and Role=worker for Ansible inventory.

## Before deployment

The public EKS API endpoint is restricted by endpoint_public_access_cidrs. The default 127.0.0.1/32 is a placeholder and will not allow a remote administrator to connect.

Copy the example file and replace the CIDR with the administrator's current public IP:

```powershell
Copy-Item .\terraform.tfvars.example .\terraform.tfvars
```

Edit terraform.tfvars and set the correct /32 address. Keep this file private and do not commit it.

The charts currently use local Kind image names. For EKS, publish the three service images to a registry accessible by the worker nodes and update the Helm image.repository values.

## Validate

Run from this directory:

```powershell
terraform fmt -check
terraform init -backend=false
terraform validate
terraform plan
```

Review the plan before creating resources. The configuration creates chargeable AWS resources, including EKS, EC2 and a NAT Gateway. Check the AWS Pricing Calculator for the expected region and usage.

Terraform state is stored locally because no remote backend is configured. State files, plan files and real tfvars files are excluded from Git. Keep them in a secure location.

Do not run terraform apply until the AWS account owner has reviewed and approved the full plan and cost estimate.
