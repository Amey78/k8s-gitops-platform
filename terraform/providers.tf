provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project = "Capstone5"
      Managed = "Terraform"
    }
  }
}
