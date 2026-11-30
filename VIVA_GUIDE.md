# NovaChat — DevOps Viva & Technical Exam Guide

**Subject:** INT378: Advancements in Cloud and DevOps  
**Student Name:** Kapil Kumar  
**Roll No:** 29 | **Reg No:** 12318760 | **Section:** K2O2313  
**Project Title:** NovaChat : Real-time Group Messaging Platform  

---

## 🎯 1. 60-Second Elevator Pitch (Start Your Viva With This)

> *"Good morning/afternoon, Ma'am/Sir. My project is NovaChat, a cloud-native, real-time group messaging platform built with a microservices architecture and managed through modern DevOps practices.*
> 
> *Instead of building a traditional monolith, I decoupled the platform into an Authentication Service, a real-time Messaging Service, an API Gateway, and a Next.js frontend. This prevents CPU-heavy password hashing from blocking Node.js's single-threaded event loop, keeping WebSocket message delivery sub-100ms.*
> 
> *From a DevOps perspective, I containerized all services using Docker, orchestrated them with Docker Compose, automated CI/CD using both Jenkins and GitHub Actions with DevSecOps security scanning, codified the infrastructure using Terraform (both for local container environments and cloud deployment), prepared Kubernetes manifests with Horizontal Pod Autoscaling, and instrumented real-time observability using Prometheus and Grafana.*
> 
> *Because my AWS 6-month promotional tier expired, I chose a cloud-agnostic approach using Terraform and Docker, allowing the entire production-grade stack to run and be demonstrated 100% locally on my machine without any ongoing cloud costs."*

---

## 🖥️ 2. Step-by-Step Local Viva Demonstration Flow

Follow this exact order when demonstrating to your teacher:

### Step 1: Run Backend Tests (Demonstrating CI / Unit Testing)
Open a terminal in `NovaChat`:
```bash
cd backend
npm test
```
**What to point out:**  
Show that 3 automated test suites pass:
1. `DevSecOps Test: bcrypt password hashing and verification` (security compliance)
2. `DevSecOps Test: JWT token signing and verification across microservices` (stateless auth)
3. `Microservice Architecture: Port isolation validation` (preventing `EADDRINUSE` port collision)

---

### Step 2: Show Microservices Running via Docker Compose
Make sure Docker Desktop is running, then in `NovaChat`:
```bash
docker compose up -d --build
```
Check running containers:
```bash
docker ps
```
**What to show:**
1. `novachat_frontend` running on port 3000
2. `novachat_auth` running on port 5001
3. `novachat_messaging` running on port 5002
4. `novachat_api` running on port 5000

Open your browser:
- Go to `http://localhost:3000`
- Open a second incognito browser window at `http://localhost:3000`
- Register user `kapil` on tab 1 and user `student2` on tab 2
- Join room `DevOps` on both tabs
- Send a message from tab 1 and show it appearing instantaneously in tab 2 via WebSockets!

---

### Step 3: Demonstrate Infrastructure as Code (Terraform)
Show your teacher that you use **Terraform** as a cloud-agnostic IaC engine:

```bash
cd terraform/docker
terraform validate
terraform plan
```
*(Confirms `Success! The configuration is valid.` and shows planned container creation!)*

**What to explain:**
1. **Why Terraform over CloudFormation:**  
   *"Ma'am, AWS CloudFormation is proprietary to AWS and locks you into their ecosystem. Terraform is open-source, vendor-agnostic, and can manage local Docker containers, Kubernetes, or any cloud provider using the same HCL syntax and state management engine."*
2. **Local Docker IaC (`terraform/docker/`):**  
   Shows how Terraform declares bridge networks and container instances right on your local machine using `kreuzwerker/docker` provider.
3. **Cloud Production Blueprint (`terraform/aws/`):**  
   Show [terraform/aws/main.tf](file:///e:/NovaChat/terraform/aws/main.tf) (VPC, Subnet, IGW), [terraform/aws/security_groups.tf](file:///e:/NovaChat/terraform/aws/security_groups.tf) (Security Groups), and [terraform/aws/ec2.tf](file:///e:/NovaChat/terraform/aws/ec2.tf) (EC2 instance).
4. **The Swap Space Story (Key Viva Talking Point):**  
   Explain that on AWS Free Tier (`t2.micro`), the 1GB RAM causes Next.js builds to crash via the Linux Out-Of-Memory (OOM) Killer. You solved this in `user_data` by provisioning a 2GB swapfile (`fallocate -l 2G /swapfile`, `mkswap`, `swapon`)!

---

### Step 4: Demonstrate Observability (Prometheus & Grafana)
In your terminal, start the monitoring stack:
```bash
docker compose -f docker-compose.monitoring.yml up -d
```
1. Open Prometheus at `http://localhost:9090/targets`
   - Show `auth-service`, `messaging-service`, and `api-service` listed as **UP (1/1)**.
2. Open Grafana at `http://localhost:3001` (login: `admin` / `admin`):
   - Open the provisioned dashboard: **NovaChat Real-Time Observability**.
   - Show the live stat gauges: Send 5 messages in chat, and watch the **"Total Chat Messages Broadcasted"** and **"Active WebSocket Connections"** increment in real time!
   - Explain how `prom-client` in Node.js exposes `/metrics` for Prometheus to scrape.

---

### Step 5: Demonstrate Jenkins CI/CD in Docker
Start the Jenkins container:
```bash
docker compose -f docker-compose.jenkins.yml up -d
```
1. Open `http://localhost:8080` in your browser.
2. Show the [Jenkinsfile](file:///e:/NovaChat/Jenkinsfile) in your codebase:
   - Walk through the 7 declarative stages:
     - Stage 1: Checkout
     - Stage 2: Install Dependencies
     - Stage 3: Run Test Suite (`npm test`)
     - Stage 4: DevSecOps Security Scan (`npm audit`)
     - Stage 5: Build Container Images
     - Stage 6: Deploy Microservices Stack (`docker compose up -d`)
     - Stage 7: Smoke & Health Checks (`curl http://localhost:5001/health`)

---

### Step 6: Walk Through Kubernetes (K8s) Manifests
Open the `k8s/` folder:
1. `00-namespace.yaml`: Organizes resources in `novachat` namespace.
2. `01-configmap-secrets.yaml`: 12-factor separation of configuration and sensitive secrets (`MONGO_URI`, `JWT_SECRET`).
3. `02-auth-service.yaml` & `03-messaging-service.yaml`: Deployments with 2 replicas, resource requests/limits, and liveness/readiness probes.
4. `06-ingress.yaml`: Routes HTTP `/` to frontend, `/api/auth` to auth, and `/socket.io` with WebSocket upgrade annotations to messaging.
5. `07-hpa.yaml`: Horizontal Pod Autoscaler that automatically scales pods from 2 up to 10 when CPU utilization exceeds 70%.

---

## ❓ 3. Top 15 Viva Questions & Bulletproof Answers

#### Q1: Why did you choose Terraform over AWS CloudFormation?
> **Answer:** *"CloudFormation is tightly coupled to AWS and uses proprietary JSON/YAML, meaning you cannot use it for on-premise, multi-cloud, or local Docker environments. Terraform is open-source, uses HashiCorp Configuration Language (HCL), supports hundreds of providers (including Docker, Kubernetes, AWS, and Azure), and uses state files to safely preview changes with `terraform plan` before applying them."*

#### Q2: How can Terraform manage Docker containers locally without AWS?
> **Answer:** *"Terraform has a Docker provider (`kreuzwerker/docker`). Instead of talking to AWS cloud APIs, Terraform communicates directly with our local Docker daemon (via the Docker socket or named pipe). It can declare networks, build images, and manage container lifecycles declaratively on any machine without needing a cloud subscription."*

#### Q3: Why did you separate Auth and Messaging into two microservices instead of one backend?
> **Answer:** *"Node.js operates on a single-threaded event loop. Password hashing with bcrypt is intentionally CPU-intensive. In a monolith, simultaneous login requests block the event loop, freezing real-time WebSocket packet distribution. Decoupling them ensures the Messaging Service always maintains sub-100ms message delivery regardless of login traffic."*

#### Q4: What is the difference between WebSockets and HTTP Polling?
> **Answer:** *"HTTP polling repeatedly opens and closes TCP connections with heavy HTTP headers every few seconds, wasting server bandwidth and CPU cycles even when no new messages exist. WebSockets use an initial HTTP 101 Upgrade handshake, establishing a persistent, bi-directional, full-duplex TCP tunnel with tiny frame headers (2-10 bytes), allowing instant push from server to client."*

#### Q5: How do you authenticate WebSocket connections with JWT?
> **Answer:** *"During the WebSocket handshake, the client passes the JWT in `socket.handshake.auth.token`. The messaging server intercepts this in an `io.use()` middleware and verifies the cryptographic signature using the shared secret. If valid, the user's identity is attached to the socket (`socket.user = decoded`); if invalid, the handshake is rejected before connection establishment."*

#### Q6: Why did you use multi-stage Docker builds for the Next.js frontend?
> **Answer:** *"A standard build includes Node.js build tools, TypeScript compilers, and dev dependencies, resulting in a 1GB+ image. A multi-stage Dockerfile builds the app in an intermediate stage and copies only the compiled `.next` production bundle into an Alpine runner stage, reducing image size to under 200MB, improving security and deploy speed."*

#### Q7: What is the Linux OOM Killer and how did you resolve it on AWS Free Tier?
> **Answer:** *"The AWS Free Tier `t2.micro` has only 1GB RAM. Compiling Next.js with Webpack requires ~1.5GB to 2GB RAM. When RAM is exhausted, the Linux Out-Of-Memory Killer forcibly terminates the build process. I resolved this by provisioning 2GB of Swap Space on the EBS volume (`fallocate -l 2G /swapfile`, `mkswap`, `swapon`), expanding total virtual memory to 3GB."*

#### Q8: What is a Declarative Jenkins Pipeline?
> **Answer:** *"A Declarative Pipeline uses a structured `pipeline { agent any ... stages { ... } }` syntax written in a `Jenkinsfile`. It defines sequential execution stages—Checkout, Install, Test, Security Scan, Docker Build, and Deploy—making the build reproducible and version-controlled inside Git."*

#### Q9: What DevSecOps practices did you integrate into your pipeline?
> **Answer:** *"I integrated static dependency vulnerability auditing using `npm audit` and container vulnerability scanning using Trivy to inspect filesystem and package vulnerabilities before deploying to production."*

#### Q10: How does Prometheus collect metrics from your microservices?
> **Answer:** *"Prometheus uses a pull-based model. I instrumented our microservices using the `prom-client` npm library, which exposes an HTTP endpoint at `/metrics`. Prometheus scrapes this endpoint every 15 seconds to collect process CPU, memory, active WebSocket connections, and message counts."*

#### Q11: What is Grafana's role in your architecture?
> **Answer:** *"Grafana is an observability dashboard platform. It connects to Prometheus as a data source and visualizes collected time-series metrics through live graphs and stat panels, alerting us when thresholds like high memory or connection spikes are crossed."*

#### Q12: How do Docker Compose and Kubernetes differ?
> **Answer:** *"Docker Compose is designed for single-host multi-container development and simple deployments. Kubernetes is an enterprise-grade container orchestrator designed for multi-node clusters, providing automated rolling updates, self-healing pod restarts, ingress controllers, and Horizontal Pod Autoscaling (HPA)."*

#### Q13: What does the Kubernetes Ingress Controller do?
> **Answer:** *"An Ingress Controller acts as an intelligent HTTP/HTTPS reverse proxy into the cluster. In our `06-ingress.yaml`, it routes `/` traffic to the frontend service, `/api/auth` to the auth service, and `/socket.io` with WebSocket upgrade headers to the messaging service."*

#### Q14: How would you scale the Messaging Service horizontally across multiple servers?
> **Answer:** *"Currently, active sockets live in the single instance RAM. To scale horizontally across multiple instances or pods, we use the Socket.IO Redis Pub/Sub adapter. When Server 1 receives a message, it publishes it to Redis, which broadcasts it across all other server instances to reach users connected on Server 2."*

#### Q15: What are 12-Factor App principles and how did you apply them?
> **Answer:** *"12-Factor App is a methodology for building cloud-native apps. In NovaChat, I applied:
> 1. **Codebase:** One codebase tracked in revision control (Monorepo).
> 2. **Config:** Strict separation of config and secrets via environment variables and K8s ConfigMaps/Secrets.
> 3. **Processes:** Stateless Auth Service processes.
> 4. **Port Binding:** Self-contained services binding to explicit ports (5000, 5001, 5002, 3000).
> 5. **Dev/Prod Parity:** Docker containerization ensures identical execution everywhere."*

---

## 📋 4. Terminal Command Cheat Sheet for Demo

| Action | Command |
|---|---|
| Run backend tests | `cd backend && npm test` |
| Start all microservices | `docker compose up -d --build` |
| Check running containers | `docker ps` |
| View container logs | `docker logs -f novachat_messaging` |
| Start monitoring stack | `docker compose -f docker-compose.monitoring.yml up -d` |
| Start Jenkins in Docker | `docker compose -f docker-compose.jenkins.yml up -d` |
| Get Jenkins admin password | `docker logs novachat_jenkins` |
| Validate Terraform (Local Docker) | `cd terraform/docker && terraform validate` |
| Validate Terraform (AWS Cloud) | `cd terraform/aws && terraform validate` |
| Stop all containers | `docker compose down` |
