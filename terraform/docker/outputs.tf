output "network_id" {
  description = "Docker bridge network ID provisioned by Terraform"
  value       = docker_network.novachat_net.id
}

output "frontend_url" {
  description = "Local NovaChat Frontend UI URL"
  value       = "http://localhost:3000"
}

output "auth_service_url" {
  description = "Local Auth Service API URL"
  value       = "http://localhost:5001/health"
}

output "messaging_service_url" {
  description = "Local Messaging Service WebSocket URL"
  value       = "http://localhost:5002/health"
}

output "api_service_url" {
  description = "Local API Gateway Service URL"
  value       = "http://localhost:5000/health"
}
