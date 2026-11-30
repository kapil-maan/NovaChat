# NovaChat — Cloud-Native Real-Time Messaging Platform

NovaChat is a containerized, microservices-based real-time group chat platform designed for high-concurrency, low-latency communication. It integrates modern frontend engineering with decoupled Node.js microservices, containerization with Docker, CI/CD automation via Jenkins & GitHub Actions, Infrastructure as Code (IaC) with Terraform, and observability with Prometheus & Grafana.

---

## 🏗️ Architecture Overview

NovaChat separates compute-intensive operations from latency-sensitive networking logic to prevent event loop bottlenecks:

```
                          ┌──────────────────────────┐
                          │   Next.js 16 Frontend    │
                          │     (Port 3000)          │
                          └─────────────┬────────────┘
                                        │
                 ┌──────────────────────┴──────────────────────┐
                 │ HTTP (REST)                                 │ WS (Socket.IO)
                 ▼                                             ▼
       ┌───────────────────┐                         ┌───────────────────┐
       │   Auth Service    │                         │ Messaging Service │
       │    (Port 5001)    │                         │    (Port 5002)    │
       └─────────┬─────────┘                         └─────────┬─────────┘
                 │                                             │
                 │ Mongoose ODM                                │ Mongoose ODM
                 └──────────────────────┬──────────────────────┘
                                        ▼
                           ┌─────────────────────────┐
                           │      MongoDB Atlas      │
                           │   (Managed NoSQL DB)    │
                           └─────────────────────────┘
```

### Why Microservices Instead of a Monolith?
Node.js uses a single-threaded event loop. In a monolithic chat app, CPU-intensive tasks like password hashing (`bcrypt`) block the event loop, freezing real-time WebSocket packet distribution. 
By isolating the **Auth Service** (stateless REST) from the **Messaging Service** (stateful WebSockets), chat delivery remains sub-100ms even during surges in user logins.

---

## 🛠️ Tech Stack & DevOps Toolchain

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS, Socket.IO Client |
| **Microservices** | Node.js (v20), Express.js, Socket.IO, JWT, bcryptjs, prom-client |
| **Database** | MongoDB Atlas (Cloud NoSQL) |
| **Containerization** | Docker, Multi-Stage Dockerfiles, Docker Compose |
| **CI/CD Automation** | Jenkins (Declarative Pipeline), GitHub Actions |
| **Infrastructure as Code** | Terraform (Docker Provider & AWS Provider) |
| **Container Orchestration** | Kubernetes Manifests (Deployments, Services, Ingress, HPA) |
| **Monitoring & Observability**| Prometheus, Grafana, Node Exporter |
| **DevSecOps** | Trivy vulnerability scanner, npm security audit |

---

## 📁 Repository Structure

```
NovaChat/
├── .github/workflows/          # GitHub Actions CI/CD pipeline
├── backend/
│   ├── services/
│   │   ├── auth-service/       # Port 5001: JWT & user authentication
│   │   ├── messaging-service/  # Port 5002: Real-time Socket.IO chat
│   │   └── api-service/        # Port 5000: API Gateway & rooms catalog
│   ├── tests/                  # Automated integration test suite
│   ├── package.json            # Monorepo backend dependencies
│   └── .env                    # Environment variables (git-ignored)
├── frontend/                   # Next.js 16 Web application (Port 3000)
├── jenkins/                    # Custom Jenkins container with Docker CLI
├── k8s/                        # Kubernetes manifests & HPA autoscaling
├── monitoring/
│   ├── prometheus/             # Prometheus scrape configs & alert rules
│   └── grafana/                # Provisioned dashboards & Prometheus datasource
├── terraform/                  # Infrastructure as Code
│   ├── docker/                 # Local Docker IaC (100% Free, No AWS required)
│   └── aws/                    # Cloud IaC Blueprint (VPC, Subnet, SG, EC2)
├── docker-compose.yml          # Core microservices orchestration
├── docker-compose.jenkins.yml  # Local Jenkins CI/CD container
├── docker-compose.monitoring.yml # Prometheus + Grafana monitoring stack
├── Jenkinsfile                 # Declarative multi-stage CI/CD pipeline
└── README.md
```

---

## 🚀 How to Run Locally

### Prerequisites
- [Node.js 20+](https://nodejs.org/) installed
- [Docker Desktop](https://www.docker.com/) installed
- [Terraform](https://developer.hashicorp.com/terraform/downloads) installed

### 1. Quick Start via Docker Compose (Recommended)

1. Clone the repository and configure environment variables:
   ```bash
   cp .env.example .env
   ```
2. Build and run the entire microservices stack:
   ```bash
   docker compose up -d --build
   ```
3. Access the services in your browser:
   - **Frontend App**: [http://localhost:3000](http://localhost:3000)
   - **Auth API Health**: [http://localhost:5001/health](http://localhost:5001/health)
   - **Messaging Health**: [http://localhost:5002/health](http://localhost:5002/health)
   - **API Gateway Health**: [http://localhost:5000/health](http://localhost:5000/health)

4. Stop the containers:
   ```bash
   docker compose down
   ```

---

### 2. Infrastructure as Code via Terraform (Local Docker Provider)

You can manage and provision the entire multi-container infrastructure using Terraform without needing an AWS account:

```bash
cd terraform/docker
terraform init
terraform validate
terraform plan
# terraform apply (provisions containers & bridge network directly via Docker)
# terraform destroy (cleans up provisioned containers)
```

---

### 3. Running Prometheus & Grafana Monitoring Stack

1. Spin up the observability cluster:
   ```bash
   docker compose -f docker-compose.monitoring.yml up -d
   ```
2. Access monitoring interfaces:
   - **Prometheus UI**: [http://localhost:9090](http://localhost:9090)
   - **Grafana Dashboards**: [http://localhost:3001](http://localhost:3001) *(User: `admin` / Password: `admin`)*
3. View the auto-provisioned **NovaChat Real-Time Observability** dashboard showing:
   - Active WebSocket connections
   - Total messages broadcasted
   - Node.js event loop lag and process RAM usage

---

### 4. Running Jenkins CI/CD in Docker

1. Launch the Jenkins server:
   ```bash
   docker compose -f docker-compose.jenkins.yml up -d
   ```
2. Open Jenkins in your browser: [http://localhost:8080](http://localhost:8080)
3. Retrieve the initial admin password from the container logs:
   ```bash
   docker logs novachat_jenkins
   ```
4. Create a new Pipeline job pointing to your `Jenkinsfile`.

---

### 5. Running Without Docker (Standard Node.js)

1. **Install backend dependencies and run tests**:
   ```bash
   cd backend
   npm install
   npm test
   ```
2. **Start microservices** (in separate terminal windows):
   ```bash
   npm run start:auth        # Port 5001
   npm run start:messaging   # Port 5002
   npm run start:api         # Port 5000
   ```
3. **Start frontend**:
   ```bash
   cd ../frontend
   npm install
   npm run dev              # Port 3000
   ```

---

### 6. Cloud IaC Blueprint (Terraform AWS)

For production cloud deployments, the AWS configuration is codified in `terraform/aws`:
```bash
cd terraform/aws
terraform init
terraform validate
terraform plan
```
> **Memory Optimization Note:** The AWS Free Tier (`t2.micro`) provides only 1GB RAM, which causes Next.js builds to crash due to Linux Out-Of-Memory (OOM). The Terraform `user_data` script in [terraform/aws/ec2.tf](file:///e:/NovaChat/terraform/aws/ec2.tf) automatically provisions a **2GB swapfile** (`/swapfile`), extending virtual memory to 3GB to guarantee smooth builds.

---

## ☸️ Kubernetes Deployment

Deploy all microservices to a local or cloud Kubernetes cluster:

```bash
kubectl apply -f k8s/00-namespace.yaml
kubectl apply -f k8s/01-configmap-secrets.yaml
kubectl apply -f k8s/02-auth-service.yaml
kubectl apply -f k8s/03-messaging-service.yaml
kubectl apply -f k8s/04-api-service.yaml
kubectl apply -f k8s/05-frontend.yaml
kubectl apply -f k8s/06-ingress.yaml
kubectl apply -f k8s/07-hpa.yaml
```
Verify pod status:
```bash
kubectl get pods -n novachat
```
