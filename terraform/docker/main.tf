terraform {
  required_version = ">= 1.5.0"
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0.2"
    }
  }
}

# Local Docker provider: provisions infrastructure directly on host machine without AWS
provider "docker" {}

# Isolated Docker bridge network managed by Terraform
resource "docker_network" "novachat_net" {
  name = "novachat_tf_network"
}

# 1. Auth Service Container
resource "docker_container" "auth_service" {
  name    = "novachat_auth_tf"
  image   = "novachat-auth:latest"
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.novachat_net.name
  }

  ports {
    internal = 5001
    external = 5001
  }

  env = [
    "PORT=5001",
    "AUTH_SERVICE_PORT=5001",
    "MONGO_URI=${var.mongo_uri}",
    "JWT_SECRET=${var.jwt_secret}"
  ]
}

# 2. Messaging Service Container
resource "docker_container" "messaging_service" {
  name    = "novachat_messaging_tf"
  image   = "novachat-messaging:latest"
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.novachat_net.name
  }

  ports {
    internal = 5002
    external = 5002
  }

  env = [
    "PORT=5002",
    "MESSAGING_SERVICE_PORT=5002",
    "MONGO_URI=${var.mongo_uri}",
    "JWT_SECRET=${var.jwt_secret}"
  ]
}

# 3. API Gateway Service Container
resource "docker_container" "api_service" {
  name    = "novachat_api_tf"
  image   = "novachat-api:latest"
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.novachat_net.name
  }

  ports {
    internal = 5000
    external = 5000
  }

  env = [
    "PORT=5000",
    "API_SERVICE_PORT=5000"
  ]
}

# 4. Frontend Web UI Container
resource "docker_container" "frontend" {
  name    = "novachat_frontend_tf"
  image   = "novachat-frontend:latest"
  restart = "unless-stopped"

  networks_advanced {
    name = docker_network.novachat_net.name
  }

  ports {
    internal = 3000
    external = 3000
  }

  env = [
    "PORT=3000",
    "NEXT_PUBLIC_AUTH_URL=http://localhost:5001",
    "NEXT_PUBLIC_MESSAGING_URL=http://localhost:5002",
    "NEXT_PUBLIC_API_URL=http://localhost:5000"
  ]
}
