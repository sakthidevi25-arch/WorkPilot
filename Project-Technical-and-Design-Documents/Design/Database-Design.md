# Database Design

## Entities and Relationships
- `User` owns identity, role, and account status.
- `Patient` stores scoped demographic and contact data.
- `Doctor` stores provider profile and specialty data.
- `DoctorSchedule` stores recurring hours and date-specific exceptions.
- `Appointment` links a patient and doctor to a time slot and status.
- `Notification` stores a minimal message reference, channel, status, and delivery timestamps.

`User` may administer many doctors or patients according to role. A `Doctor` has many schedules and appointments. A `Patient` has many appointments. An appointment may produce multiple notification attempts.

## Keys and Constraints
Use UUID primary keys, foreign keys with explicit delete behavior, unique doctor identifiers, indexed appointment `(doctor_id, start_at)`, indexed patient history `(patient_id, start_at)`, and a uniqueness or exclusion strategy that prevents overlapping confirmed appointments.

## Sample SQL Definitions
```sql
CREATE TABLE doctor (id UUID PRIMARY KEY, name VARCHAR(200) NOT NULL, specialty VARCHAR(120), active BOOLEAN NOT NULL DEFAULT TRUE);
CREATE TABLE patient (id UUID PRIMARY KEY, name VARCHAR(200) NOT NULL, date_of_birth DATE, phone VARCHAR(40), created_at TIMESTAMP NOT NULL);
CREATE TABLE doctor_schedule (id UUID PRIMARY KEY, doctor_id UUID NOT NULL REFERENCES doctor(id), starts_at TIMESTAMP NOT NULL, ends_at TIMESTAMP NOT NULL, schedule_type VARCHAR(30) NOT NULL);
CREATE TABLE appointment (id UUID PRIMARY KEY, patient_id UUID NOT NULL REFERENCES patient(id), doctor_id UUID NOT NULL REFERENCES doctor(id), starts_at TIMESTAMP NOT NULL, ends_at TIMESTAMP NOT NULL, status VARCHAR(30) NOT NULL, idempotency_key VARCHAR(100) UNIQUE);
CREATE TABLE app_user (id UUID PRIMARY KEY, email VARCHAR(320) UNIQUE NOT NULL, role VARCHAR(40) NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE);
CREATE TABLE notification (id UUID PRIMARY KEY, appointment_id UUID REFERENCES appointment(id), channel VARCHAR(30) NOT NULL, status VARCHAR(30) NOT NULL, provider_message_id VARCHAR(200), created_at TIMESTAMP NOT NULL);
```

Production migrations must add indexes, encryption strategy, retention rules, and database-specific overlap constraints after review.
