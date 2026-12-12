variable "aws_region" {
  description = "AWS region for the Capstone 5 platform"
  type        = string
  default     = "ap-south-1"
}

variable "cluster_name" {
  description = "Name of the EKS cluster"
  type        = string
  default     = "capstone5-eks"
}

variable "cluster_version" {
  description = "Kubernetes version for EKS"
  type        = string
  default     = "1.37"
}

variable "endpoint_public_access_cidrs" {
  description = "Client CIDR blocks allowed to reach the public EKS API endpoint. Replace the documentation-only default before deployment."
  type        = list(string)
  default     = ["127.0.0.1/32"]

  validation {
    condition = alltrue([
      for cidr in var.endpoint_public_access_cidrs :
      can(cidrhost(cidr, 0)) && try(
        tonumber(split("/", cidr)[1]) >= (strcontains(cidr, ":") ? 64 : 24),
        false
      )
    ])
    error_message = "Provide valid, narrow client CIDR blocks (/24 or narrower for IPv4, /64 or narrower for IPv6)."
  }
}
