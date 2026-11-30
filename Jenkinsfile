pipeline {
    agent any

    environment {
        AUTH_IMAGE = "novachat-auth:${BUILD_NUMBER}"
        MESSAGING_IMAGE = "novachat-messaging:${BUILD_NUMBER}"
        API_IMAGE = "novachat-api:${BUILD_NUMBER}"
        FRONTEND_IMAGE = "novachat-frontend:${BUILD_NUMBER}"
    }

    stages {
        stage('1. Code Checkout') {
            steps {
                echo 'Checking out latest code from version control...'
                checkout scm
            }
        }

        stage('2. Install Dependencies') {
            steps {
                echo 'Installing backend and frontend dependencies...'
                dir('backend') {
                    sh 'npm install'
                }
            }
        }

        stage('3. Run Test Suite') {
            steps {
                echo 'Executing automated Node.js unit and integration tests...'
                dir('backend') {
                    sh 'npm test'
                }
            }
        }

        stage('4. DevSecOps Security Scan') {
            steps {
                echo 'Performing dependency vulnerability audit...'
                dir('backend') {
                    sh 'npm audit --audit-level=critical || true'
                }
            }
        }

        stage('5. Build Container Images') {
            steps {
                echo 'Building multi-container microservice images with Docker...'
                sh "docker build -t ${AUTH_IMAGE} ./backend/services/auth-service"
                sh "docker build -t ${MESSAGING_IMAGE} ./backend/services/messaging-service"
                sh "docker build -t ${API_IMAGE} ./backend/services/api-service"
                sh "docker build -t ${FRONTEND_IMAGE} ./frontend"
            }
        }

        stage('6. Deploy Microservices Stack') {
            steps {
                echo 'Deploying application stack via Docker Compose...'
                sh 'docker compose down || true'
                sh 'docker compose up -d'
            }
        }

        stage('7. Smoke & Health Checks') {
            steps {
                echo 'Validating service availability...'
                sleep 5
                sh 'curl -f http://localhost:5001/health || exit 1'
                sh 'curl -f http://localhost:5002/health || exit 1'
                sh 'curl -f http://localhost:5000/health || exit 1'
                echo 'All NovaChat microservices are healthy and operational!'
            }
        }
    }

    post {
        success {
            echo "CI/CD Pipeline Build #${BUILD_NUMBER} completed successfully!"
        }
        failure {
            echo "Pipeline build failed. Review logs for debugging."
        }
    }
}
