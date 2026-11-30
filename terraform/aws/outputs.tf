output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.novachat_server.id
}

output "instance_public_ip" {
  description = "Public IP address of the provisioned NovaChat server"
  value       = aws_instance.novachat_server.public_ip
}

output "instance_public_dns" {
  description = "Public DNS hostname of the EC2 instance"
  value       = aws_instance.novachat_server.public_dns
}

output "ssh_command" {
  description = "SSH command to connect to the EC2 server"
  value       = "ssh -i ${var.key_name}.pem ubuntu@${aws_instance.novachat_server.public_ip}"
}

output "frontend_url" {
  description = "NovaChat Web Frontend URL"
  value       = "http://${aws_instance.novachat_server.public_ip}:3000"
}

output "auth_service_url" {
  description = "Authentication API URL"
  value       = "http://${aws_instance.novachat_server.public_ip}:5001"
}

output "messaging_service_url" {
  description = "Messaging WebSocket URL"
  value       = "http://${aws_instance.novachat_server.public_ip}:5002"
}

output "jenkins_url" {
  description = "Jenkins CI/CD Automation UI"
  value       = "http://${aws_instance.novachat_server.public_ip}:8080"
}

output "grafana_url" {
  description = "Grafana Observability Dashboard"
  value       = "http://${aws_instance.novachat_server.public_ip}:3001"
}
