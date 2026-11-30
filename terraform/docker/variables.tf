variable "mongo_uri" {
  description = "MongoDB connection string"
  type        = string
  default     = "mongodb+srv://novachat_admin:novachat_admin@cluster0.22vdokj.mongodb.net/novachat?appName=Cluster0"
}

variable "jwt_secret" {
  description = "JWT Secret Key"
  type        = string
  default     = "super_secret_novachat_key_123"
}
