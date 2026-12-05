CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
SET search_path TO public, extensions;

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('child', 'caregiver', 'neurologist', 'admin');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('active', 'suspended', 'deactivated');

-- CreateEnum
CREATE TYPE "ConsentType" AS ENUM ('data_collection', 'microphone', 'monitoring');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('suspected', 'confirmed', 'dismissed');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('seizure_alert', 'aura_alert', 'video_review', 'safety_escalation', 'rag_forwarded', 'reminder');

-- CreateEnum
CREATE TYPE "DeliveryChannel" AS ENUM ('push', 'sms', 'voice');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('pending', 'sent', 'delivered', 'failed', 'acknowledged');

-- CreateEnum
CREATE TYPE "GrowthTheme" AS ENUM ('plant', 'car', 'dinosaur');

-- CreateEnum
CREATE TYPE "InputMode" AS ENUM ('text', 'voice');

-- CreateEnum
CREATE TYPE "SafetyStatus" AS ENUM ('safe', 'flagged', 'escalated');

-- CreateEnum
CREATE TYPE "EscalationStatus" AS ENUM ('open', 'in_review', 'resolved');

-- CreateEnum
CREATE TYPE "VideoResult" AS ENUM ('safe', 'flagged');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('not_required', 'pending', 'approved', 'blocked');

-- CreateEnum
CREATE TYPE "ModuleItemType" AS ENUM ('video', 'text', 'scenario');

-- CreateEnum
CREATE TYPE "TrainingStatus" AS ENUM ('not_started', 'in_progress', 'completed');

-- CreateEnum
CREATE TYPE "RagStatus" AS ENUM ('answered', 'forwarded', 'doctor_replied');

-- CreateTable
CREATE TABLE "users" (
    "user_id" UUID NOT NULL,
    "role" "Role" NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "password_hash" TEXT,
    "pin_hash" TEXT,
    "mfa_enabled" BOOLEAN NOT NULL DEFAULT false,
    "mfa_secret" TEXT,
    "preferred_language" TEXT NOT NULL DEFAULT 'en',
    "status" "AccountStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "children" (
    "child_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "date_of_birth" DATE NOT NULL,
    "epilepsy_type" TEXT,
    "photosensitive" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "children_pkey" PRIMARY KEY ("child_id")
);

-- CreateTable
CREATE TABLE "caregivers" (
    "caregiver_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,

    CONSTRAINT "caregivers_pkey" PRIMARY KEY ("caregiver_id")
);

-- CreateTable
CREATE TABLE "neurologists" (
    "neurologist_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "license_no" TEXT,
    "facility" TEXT,

    CONSTRAINT "neurologists_pkey" PRIMARY KEY ("neurologist_id")
);

-- CreateTable
CREATE TABLE "child_caregivers" (
    "child_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "relationship" TEXT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "alert_order" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "child_caregivers_pkey" PRIMARY KEY ("child_id","caregiver_id")
);

-- CreateTable
CREATE TABLE "neurologist_assignments" (
    "child_id" UUID NOT NULL,
    "neurologist_id" UUID NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "neurologist_assignments_pkey" PRIMARY KEY ("child_id","neurologist_id")
);

-- CreateTable
CREATE TABLE "consents" (
    "consent_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "consent_type" "ConsentType" NOT NULL,
    "child_assent" BOOLEAN NOT NULL DEFAULT false,
    "version" TEXT,
    "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMP(3),

    CONSTRAINT "consents_pkey" PRIMARY KEY ("consent_id")
);

-- CreateTable
CREATE TABLE "devices" (
    "device_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform" TEXT NOT NULL,
    "push_token" TEXT,
    "last_seen" TIMESTAMP(3),

    CONSTRAINT "devices_pkey" PRIMARY KEY ("device_id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "log_id" UUID NOT NULL,
    "user_id" UUID,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "monitoring_sessions" (
    "session_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "device_id" UUID NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL,
    "ended_at" TIMESTAMP(3),

    CONSTRAINT "monitoring_sessions_pkey" PRIMARY KEY ("session_id")
);

-- CreateTable
CREATE TABLE "ml_models" (
    "model_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "deployed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ml_models_pkey" PRIMARY KEY ("model_id")
);

-- CreateTable
CREATE TABLE "detected_events" (
    "event_id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "model_id" UUID NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL,
    "duration_sec" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "signal_quality" TEXT NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'suspected',
    "synced_at" TIMESTAMP(3),

    CONSTRAINT "detected_events_pkey" PRIMARY KEY ("event_id")
);

-- CreateTable
CREATE TABLE "event_vitals" (
    "vital_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL,
    "heart_rate" DOUBLE PRECISION,
    "hrv" DOUBLE PRECISION,
    "breathing_rate" DOUBLE PRECISION,
    "movement_score" DOUBLE PRECISION,

    CONSTRAINT "event_vitals_pkey" PRIMARY KEY ("vital_id")
);

-- CreateTable
CREATE TABLE "caregiver_observations" (
    "observation_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "seizure_confirmed" BOOLEAN NOT NULL,
    "notes" TEXT,
    "observed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "caregiver_observations_pkey" PRIMARY KEY ("observation_id")
);

-- CreateTable
CREATE TABLE "aura_events" (
    "aura_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "feeling" TEXT NOT NULL,
    "comfort_activity" TEXT,
    "breathing_completed" BOOLEAN NOT NULL DEFAULT false,
    "opened_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aura_events_pkey" PRIMARY KEY ("aura_id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "notification_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "source_id" UUID,
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("notification_id")
);

-- CreateTable
CREATE TABLE "notification_deliveries" (
    "delivery_id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "recipient_user_id" UUID NOT NULL,
    "channel" "DeliveryChannel" NOT NULL,
    "attempt_no" INTEGER NOT NULL DEFAULT 1,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'pending',
    "sent_at" TIMESTAMP(3),
    "acknowledged_at" TIMESTAMP(3),

    CONSTRAINT "notification_deliveries_pkey" PRIMARY KEY ("delivery_id")
);

-- CreateTable
CREATE TABLE "medications" (
    "medication_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "prescribed_by" UUID,
    "name" TEXT NOT NULL,
    "dosage" TEXT NOT NULL,
    "schedule" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "medications_pkey" PRIMARY KEY ("medication_id")
);

-- CreateTable
CREATE TABLE "medication_logs" (
    "log_id" UUID NOT NULL,
    "medication_id" UUID NOT NULL,
    "logged_by" UUID NOT NULL,
    "log_date" DATE NOT NULL,
    "taken" BOOLEAN NOT NULL,
    "taken_at" TIMESTAMP(3),

    CONSTRAINT "medication_logs_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "sleep_logs" (
    "log_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "logged_by" UUID NOT NULL,
    "log_date" DATE NOT NULL,
    "hours" DOUBLE PRECISION NOT NULL,
    "quality" TEXT,

    CONSTRAINT "sleep_logs_pkey" PRIMARY KEY ("log_id")
);

-- CreateTable
CREATE TABLE "diary_entries" (
    "entry_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "entry_type" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "occurred_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diary_entries_pkey" PRIMARY KEY ("entry_id")
);

-- CreateTable
CREATE TABLE "clinical_reports" (
    "report_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "neurologist_id" UUID NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "file_url" TEXT NOT NULL,
    "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clinical_reports_pkey" PRIMARY KEY ("report_id")
);

-- CreateTable
CREATE TABLE "growth_progress" (
    "child_id" UUID NOT NULL,
    "theme" "GrowthTheme" NOT NULL DEFAULT 'plant',
    "current_stage" INTEGER NOT NULL DEFAULT 0,
    "last_growth_date" DATE,

    CONSTRAINT "growth_progress_pkey" PRIMARY KEY ("child_id")
);

-- CreateTable
CREATE TABLE "story_requests" (
    "request_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "input_mode" "InputMode" NOT NULL,
    "input_text" TEXT NOT NULL,
    "sentiment_score" DOUBLE PRECISION,
    "safety_status" "SafetyStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "story_requests_pkey" PRIMARY KEY ("request_id")
);

-- CreateTable
CREATE TABLE "stories" (
    "story_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "audio_url" TEXT,
    "saved_to_bookshelf" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stories_pkey" PRIMARY KEY ("story_id")
);

-- CreateTable
CREATE TABLE "safety_escalations" (
    "escalation_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "status" "EscalationStatus" NOT NULL DEFAULT 'open',
    "handled_by" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "safety_escalations_pkey" PRIMARY KEY ("escalation_id")
);

-- CreateTable
CREATE TABLE "video_checks" (
    "check_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "video_url" TEXT NOT NULL,
    "flash_rate" DOUBLE PRECISION,
    "luminance_change" DOUBLE PRECISION,
    "area_ratio" DOUBLE PRECISION,
    "result" "VideoResult" NOT NULL,
    "review_status" "ReviewStatus" NOT NULL DEFAULT 'not_required',
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMP(3),
    "checked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "video_checks_pkey" PRIMARY KEY ("check_id")
);

-- CreateTable
CREATE TABLE "training_modules" (
    "module_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "last_reviewed_at" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "training_modules_pkey" PRIMARY KEY ("module_id")
);

-- CreateTable
CREATE TABLE "module_items" (
    "item_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "item_type" "ModuleItemType" NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "module_items_pkey" PRIMARY KEY ("item_id")
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "question_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "question_text" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("question_id")
);

-- CreateTable
CREATE TABLE "quiz_options" (
    "option_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "option_text" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "quiz_options_pkey" PRIMARY KEY ("option_id")
);

-- CreateTable
CREATE TABLE "training_progress" (
    "caregiver_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "status" "TrainingStatus" NOT NULL DEFAULT 'not_started',
    "quiz_score" DOUBLE PRECISION,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "training_progress_pkey" PRIMARY KEY ("caregiver_id","module_id")
);

-- CreateTable
CREATE TABLE "knowledge_documents" (
    "doc_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "last_reviewed_at" DATE,

    CONSTRAINT "knowledge_documents_pkey" PRIMARY KEY ("doc_id")
);

-- CreateTable
CREATE TABLE "document_chunks" (
    "chunk_id" UUID NOT NULL,
    "doc_id" UUID NOT NULL,
    "chunk_index" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "embedding" vector(1536),

    CONSTRAINT "document_chunks_pkey" PRIMARY KEY ("chunk_id")
);

-- CreateTable
CREATE TABLE "rag_questions" (
    "question_id" UUID NOT NULL,
    "caregiver_id" UUID NOT NULL,
    "child_id" UUID,
    "question" TEXT NOT NULL,
    "answer" TEXT,
    "status" "RagStatus" NOT NULL DEFAULT 'answered',
    "forwarded_to" UUID,
    "neurologist_reply" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rag_questions_pkey" PRIMARY KEY ("question_id")
);

-- CreateTable
CREATE TABLE "rag_answer_sources" (
    "question_id" UUID NOT NULL,
    "chunk_id" UUID NOT NULL,

    CONSTRAINT "rag_answer_sources_pkey" PRIMARY KEY ("question_id","chunk_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "children_user_id_key" ON "children"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "caregivers_user_id_key" ON "caregivers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "neurologists_user_id_key" ON "neurologists"("user_id");

-- CreateIndex
CREATE INDEX "consents_child_id_idx" ON "consents"("child_id");

-- CreateIndex
CREATE INDEX "devices_user_id_idx" ON "devices"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "monitoring_sessions_child_id_started_at_idx" ON "monitoring_sessions"("child_id", "started_at");

-- CreateIndex
CREATE UNIQUE INDEX "ml_models_name_version_key" ON "ml_models"("name", "version");

-- CreateIndex
CREATE INDEX "detected_events_session_id_started_at_idx" ON "detected_events"("session_id", "started_at");

-- CreateIndex
CREATE INDEX "event_vitals_event_id_recorded_at_idx" ON "event_vitals"("event_id", "recorded_at");

-- CreateIndex
CREATE INDEX "caregiver_observations_event_id_idx" ON "caregiver_observations"("event_id");

-- CreateIndex
CREATE INDEX "aura_events_child_id_opened_at_idx" ON "aura_events"("child_id", "opened_at");

-- CreateIndex
CREATE INDEX "notifications_child_id_created_at_idx" ON "notifications"("child_id", "created_at");

-- CreateIndex
CREATE INDEX "notification_deliveries_notification_id_idx" ON "notification_deliveries"("notification_id");

-- CreateIndex
CREATE INDEX "medications_child_id_idx" ON "medications"("child_id");

-- CreateIndex
CREATE INDEX "medication_logs_medication_id_log_date_idx" ON "medication_logs"("medication_id", "log_date");

-- CreateIndex
CREATE UNIQUE INDEX "sleep_logs_child_id_log_date_key" ON "sleep_logs"("child_id", "log_date");

-- CreateIndex
CREATE INDEX "diary_entries_child_id_occurred_at_idx" ON "diary_entries"("child_id", "occurred_at");

-- CreateIndex
CREATE INDEX "clinical_reports_child_id_idx" ON "clinical_reports"("child_id");

-- CreateIndex
CREATE INDEX "story_requests_child_id_created_at_idx" ON "story_requests"("child_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "stories_request_id_key" ON "stories"("request_id");

-- CreateIndex
CREATE UNIQUE INDEX "safety_escalations_request_id_key" ON "safety_escalations"("request_id");

-- CreateIndex
CREATE INDEX "video_checks_child_id_checked_at_idx" ON "video_checks"("child_id", "checked_at");

-- CreateIndex
CREATE UNIQUE INDEX "module_items_module_id_position_key" ON "module_items"("module_id", "position");

-- CreateIndex
CREATE INDEX "quiz_questions_module_id_idx" ON "quiz_questions"("module_id");

-- CreateIndex
CREATE INDEX "quiz_options_question_id_idx" ON "quiz_options"("question_id");

-- CreateIndex
CREATE UNIQUE INDEX "document_chunks_doc_id_chunk_index_key" ON "document_chunks"("doc_id", "chunk_index");

-- CreateIndex
CREATE INDEX "rag_questions_caregiver_id_created_at_idx" ON "rag_questions"("caregiver_id", "created_at");

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregivers" ADD CONSTRAINT "caregivers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "neurologists" ADD CONSTRAINT "neurologists_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_caregivers" ADD CONSTRAINT "child_caregivers_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_caregivers" ADD CONSTRAINT "child_caregivers_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "neurologist_assignments" ADD CONSTRAINT "neurologist_assignments_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "neurologist_assignments" ADD CONSTRAINT "neurologist_assignments_neurologist_id_fkey" FOREIGN KEY ("neurologist_id") REFERENCES "neurologists"("neurologist_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consents" ADD CONSTRAINT "consents_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consents" ADD CONSTRAINT "consents_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "devices" ADD CONSTRAINT "devices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monitoring_sessions" ADD CONSTRAINT "monitoring_sessions_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monitoring_sessions" ADD CONSTRAINT "monitoring_sessions_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "devices"("device_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detected_events" ADD CONSTRAINT "detected_events_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "monitoring_sessions"("session_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detected_events" ADD CONSTRAINT "detected_events_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "ml_models"("model_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_vitals" ADD CONSTRAINT "event_vitals_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "detected_events"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_observations" ADD CONSTRAINT "caregiver_observations_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "detected_events"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caregiver_observations" ADD CONSTRAINT "caregiver_observations_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aura_events" ADD CONSTRAINT "aura_events_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("notification_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_recipient_user_id_fkey" FOREIGN KEY ("recipient_user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medications" ADD CONSTRAINT "medications_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medications" ADD CONSTRAINT "medications_prescribed_by_fkey" FOREIGN KEY ("prescribed_by") REFERENCES "neurologists"("neurologist_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medication_logs" ADD CONSTRAINT "medication_logs_medication_id_fkey" FOREIGN KEY ("medication_id") REFERENCES "medications"("medication_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medication_logs" ADD CONSTRAINT "medication_logs_logged_by_fkey" FOREIGN KEY ("logged_by") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sleep_logs" ADD CONSTRAINT "sleep_logs_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sleep_logs" ADD CONSTRAINT "sleep_logs_logged_by_fkey" FOREIGN KEY ("logged_by") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diary_entries" ADD CONSTRAINT "diary_entries_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diary_entries" ADD CONSTRAINT "diary_entries_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_reports" ADD CONSTRAINT "clinical_reports_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_reports" ADD CONSTRAINT "clinical_reports_neurologist_id_fkey" FOREIGN KEY ("neurologist_id") REFERENCES "neurologists"("neurologist_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "growth_progress" ADD CONSTRAINT "growth_progress_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "story_requests" ADD CONSTRAINT "story_requests_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stories" ADD CONSTRAINT "stories_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "story_requests"("request_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safety_escalations" ADD CONSTRAINT "safety_escalations_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "story_requests"("request_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "safety_escalations" ADD CONSTRAINT "safety_escalations_handled_by_fkey" FOREIGN KEY ("handled_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_checks" ADD CONSTRAINT "video_checks_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_checks" ADD CONSTRAINT "video_checks_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "caregivers"("caregiver_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "module_items" ADD CONSTRAINT "module_items_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "training_modules"("module_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "training_modules"("module_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_options" ADD CONSTRAINT "quiz_options_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "quiz_questions"("question_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_progress" ADD CONSTRAINT "training_progress_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "training_progress" ADD CONSTRAINT "training_progress_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "training_modules"("module_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_chunks" ADD CONSTRAINT "document_chunks_doc_id_fkey" FOREIGN KEY ("doc_id") REFERENCES "knowledge_documents"("doc_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rag_questions" ADD CONSTRAINT "rag_questions_caregiver_id_fkey" FOREIGN KEY ("caregiver_id") REFERENCES "caregivers"("caregiver_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rag_questions" ADD CONSTRAINT "rag_questions_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rag_questions" ADD CONSTRAINT "rag_questions_forwarded_to_fkey" FOREIGN KEY ("forwarded_to") REFERENCES "neurologists"("neurologist_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rag_answer_sources" ADD CONSTRAINT "rag_answer_sources_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "rag_questions"("question_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rag_answer_sources" ADD CONSTRAINT "rag_answer_sources_chunk_id_fkey" FOREIGN KEY ("chunk_id") REFERENCES "document_chunks"("chunk_id") ON DELETE RESTRICT ON UPDATE CASCADE;
