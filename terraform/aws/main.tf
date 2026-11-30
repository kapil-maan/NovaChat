terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # In production or team environments, state is stored in an S3 remote backend with DynamoDB locking.
  # For local/academic demonstration, local state is default.
  # backend "s3" {
  #   bucket         = "novachat-terraform-state-kapil"
  #   key            = "novachat/prod/terraform.tfstate"
  #   region         = "us-east-1"
  #   dynamodb_table = "novachat-tf-locks"
  # }
}

provider "aws" {
  region = var.aws_region
}

# 1. Virtual Private Cloud (VPC)
resource "aws_vpc" "novachat_vpc" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "novachat-vpc"
    Environment = var.environment
    Project     = "NovaChat"
  }
}

# 2. Internet Gateway for public connectivity
resource "aws_internet_gateway" "novachat_igw" {
  vpc_id = aws_vpc.novachat_vpc.id

  tags = {
    Name        = "novachat-igw"
    Project     = "NovaChat"
  }
}

# 3. Public Subnet
resource "aws_subnet" "novachat_public_subnet" {
  vpc_id                  = aws_vpc.novachat_vpc.id
  cidr_block              = var.public_subnet_cidr
  map_public_ip_on_launch = true
  availability_zone       = "${var.aws_region}a"

  tags = {
    Name        = "novachat-public-subnet"
    Environment = var.environment
  }
}

# 4. Route Table with default 0.0.0.0/0 route via IGW
resource "aws_route_table" "novachat_public_rt" {
  vpc_id = aws_vpc.novachat_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.novachat_igw.id
  }

  tags = {
    Name = "novachat-public-route-table"
  }
}

# 5. Route Table Association
resource "aws_route_table_association" "novachat_public_assoc" {
  subnet_id      = aws_subnet.novachat_public_subnet.id
  route_table_id = aws_route_table.novachat_public_rt.id
}
