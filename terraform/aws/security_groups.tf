# Security Group acting as stateful virtual firewall for NovaChat EC2 host
resource "aws_security_group" "novachat_sg" {
  name        = "novachat-ec2-security-group"
  description = "Allows inbound traffic for NovaChat microservices, SSH, and monitoring"
  vpc_id      = aws_vpc.novachat_vpc.id

  # Port 22: SSH remote administration
  ingress {
    description = "SSH administration access"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # In high-security production, restrict to admin IP
  }

  # Port 80: HTTP reverse proxy
  ingress {
    description = "HTTP standard web traffic"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 443: HTTPS secure traffic
  ingress {
    description = "HTTPS secure web traffic"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 3000: Next.js Frontend Application
  ingress {
    description = "Next.js Frontend Container"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 5001: Authentication Microservice REST API
  ingress {
    description = "Auth Service REST API"
    from_port   = 5001
    to_port     = 5001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 5002: Real-Time Messaging Microservice (Socket.IO)
  ingress {
    description = "Messaging Service WebSocket Protocol"
    from_port   = 5002
    to_port     = 5002
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 5000: API Gateway Service
  ingress {
    description = "API Gateway & Room Directory"
    from_port   = 5000
    to_port     = 5000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 8080: Jenkins Automation Server
  ingress {
    description = "Jenkins CI/CD Automation Web UI"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 9090: Prometheus Metrics Collector
  ingress {
    description = "Prometheus Metrics Server"
    from_port   = 9090
    to_port     = 9090
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Port 3001: Grafana Monitoring Dashboards
  ingress {
    description = "Grafana Observability Dashboard"
    from_port   = 3001
    to_port     = 3001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Outbound rule: Allow all outgoing traffic (updates, Docker Hub pulls, MongoDB Atlas calls)
  egress {
    description = "Allow all outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "novachat-sg"
    Project = "NovaChat"
  }
}
