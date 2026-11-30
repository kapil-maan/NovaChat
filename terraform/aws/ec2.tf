# Query latest Ubuntu 22.04 LTS AMI in the configured region
data "aws_ami" "ubuntu" {
  most_recent = true

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  owners = ["099720109477"] # Canonical official AWS account
}

# Free-tier eligible EC2 compute instance
resource "aws_instance" "novachat_server" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.instance_type
  key_name                    = var.key_name
  subnet_id                   = aws_subnet.novachat_public_subnet.id
  vpc_security_group_ids      = [aws_security_group.novachat_sg.id]
  associate_public_ip_address = true

  # 30 GB gp3 root storage volume (AWS Free-tier limit)
  root_block_device {
    volume_size           = 30
    volume_type           = "gp3"
    delete_on_termination = true
  }

  # Automated User Data bootstrap script
  # Mitigates 1GB RAM OOM crash by configuring 2GB Swap + installs Docker runtime
  user_data = <<-EOF
              #!/bin/bash
              set -e

              # 1. Update system package repository
              apt-get update -y
              apt-get upgrade -y

              # 2. Allocate 2GB Swap space on root EBS volume to prevent Next.js build OOM
              echo "Configuring 2GB Swap memory space..."
              fallocate -l 2G /swapfile
              chmod 600 /swapfile
              mkswap /swapfile
              swapon /swapfile
              echo '/swapfile none swap sw 0 0' >> /etc/fstab

              # 3. Install Docker Engine and Docker Compose
              apt-get install -y ca-certificates curl gnupg lsb-release git
              mkdir -p /etc/apt/keyrings
              curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
              echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
              apt-get update -y
              apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

              # 4. Start Docker and grant ubuntu user permissions
              systemctl enable docker
              systemctl start docker
              usermod -aG docker ubuntu

              echo "NovaChat EC2 bootstrap complete!"
              EOF

  tags = {
    Name        = "novachat-ec2-instance"
    Environment = var.environment
    Project     = "NovaChat"
  }
}
