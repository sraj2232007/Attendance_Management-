# Attendance Backend

Run with Maven:

```bash
cd Backend
mvn spring-boot:run
```

API endpoints:
- `POST /api/users/register` - register {name,email,password,role}
- `POST /api/users/login` - login {email,password}
- `GET /api/users` - list users

H2 console: http://localhost:8080/h2-console (JDBC URL: jdbc:h2:mem:attendance)
