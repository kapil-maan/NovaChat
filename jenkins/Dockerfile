FROM jenkins/jenkins:lts-jdk17

USER root

# Install Docker CLI and Node.js for pipeline agents
RUN apt-get update && apt-get install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    gnupg \
    lsb-release && \
    mkdir -p /etc/apt/keyrings && \
    curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/debian $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get update && apt-get install -y docker-ce-cli docker-compose-plugin nodejs && \
    rm -rf /var/lib/apt/lists/*

# Add jenkins user to docker group if exists
RUN groupadd -f docker && usermod -aG docker jenkins

USER jenkins
