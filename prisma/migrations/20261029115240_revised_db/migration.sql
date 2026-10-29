-- CreateTable
CREATE TABLE `roles` (
    `role_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,

    UNIQUE INDEX `roles_name_key`(`name`),
    PRIMARY KEY (`role_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_roles` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `role_id` INTEGER NOT NULL,

    INDEX `user_roles_user_id_idx`(`user_id`),
    INDEX `user_roles_role_id_idx`(`role_id`),
    UNIQUE INDEX `user_roles_user_id_role_id_key`(`user_id`, `role_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permissions` (
    `permission_id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,

    UNIQUE INDEX `permissions_key_key`(`key`),
    PRIMARY KEY (`permission_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `role_id` INTEGER NOT NULL,
    `permission_id` INTEGER NOT NULL,

    INDEX `role_permissions_permission_id_idx`(`permission_id`),
    PRIMARY KEY (`role_id`, `permission_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `region_tbl` (
    `region_id` INTEGER NOT NULL AUTO_INCREMENT,
    `region_name` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `region_tbl_region_name_key`(`region_name`),
    INDEX `region_tbl_region_name_idx`(`region_name`),
    PRIMARY KEY (`region_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `station_tbl` (
    `station_id` INTEGER NOT NULL AUTO_INCREMENT,
    `station_name` VARCHAR(191) NOT NULL,
    `region_id` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `station_tbl_region_id_idx`(`region_id`),
    PRIMARY KEY (`station_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_tbl` (
    `user_id` BIGINT NOT NULL AUTO_INCREMENT,
    `public_id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `full_name` VARCHAR(191) NOT NULL,
    `id_est` VARCHAR(191) NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `region_id` INTEGER NULL,
    `station_id` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `lastSyncedAt` DATETIME(3) NULL,
    `passwordSync` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `user_tbl_public_id_key`(`public_id`),
    UNIQUE INDEX `user_tbl_username_key`(`username`),
    UNIQUE INDEX `user_tbl_id_est_key`(`id_est`),
    UNIQUE INDEX `user_tbl_email_key`(`email`),
    INDEX `user_tbl_region_id_idx`(`region_id`),
    INDEX `user_tbl_station_id_idx`(`station_id`),
    INDEX `user_tbl_full_name_idx`(`full_name`),
    INDEX `user_tbl_createdAt_idx`(`createdAt`),
    INDEX `user_tbl_isActive_idx`(`isActive`),
    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `password_reset_tbl` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `password_reset_tbl_token_key`(`token`),
    INDEX `password_reset_tbl_token_idx`(`token`),
    INDEX `password_reset_tbl_user_id_fkey`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_log_tbl` (
    `log_id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `entity` VARCHAR(191) NOT NULL,
    `entity_id` BIGINT NULL,
    `description` VARCHAR(191) NULL,
    `meta` JSON NULL,
    `ip_address` VARCHAR(191) NULL,
    `user_agent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `event_log_tbl_user_id_idx`(`user_id`),
    INDEX `event_log_tbl_action_idx`(`action`),
    INDEX `event_log_tbl_createdAt_idx`(`createdAt`),
    INDEX `event_log_tbl_user_id_createdAt_idx`(`user_id`, `createdAt`),
    INDEX `event_log_tbl_entity_entity_id_idx`(`entity`, `entity_id`),
    PRIMARY KEY (`log_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_verification_tbl` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `verified` BOOLEAN NOT NULL DEFAULT false,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `lockedUntil` DATETIME(3) NULL,
    `resendCount` INTEGER NOT NULL DEFAULT 0,
    `lastSentAt` DATETIME(3) NULL,

    INDEX `email_verification_tbl_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cases_tbl` (
    `case_id` BIGINT NOT NULL AUTO_INCREMENT,
    `public_id` VARCHAR(191) NOT NULL,
    `reference_number` VARCHAR(191) NOT NULL,
    `related_case_id` BIGINT NULL,
    `case_number` VARCHAR(191) NOT NULL,
    `incident_type` VARCHAR(191) NULL,
    `nature_of_claim` VARCHAR(191) NULL,
    `cause_of_action` VARCHAR(191) NULL,
    `case_stage` ENUM('PENDING', 'EDIT', 'FILED', 'MENTION', 'HEARING', 'JUDGMENT', 'CLOSED') NOT NULL DEFAULT 'PENDING',
    `status` ENUM('ACTIVE_PRE_TRIAL', 'ACTIVE_HEARING', 'ACTIVE_AWAITING_JUDGMENT', 'AWAITING_SETTLEMENT', 'SETTLED', 'JUDGMENT_WON', 'JUDGMENT_LOST', 'APPEAL_FILED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE_PRE_TRIAL',
    `cluster_id` INTEGER NULL,
    `region_id` INTEGER NOT NULL,
    `station_id` INTEGER NOT NULL,
    `created_by_id` BIGINT NULL,
    `assigned_to_id` BIGINT NULL,
    `court_id` INTEGER NOT NULL,
    `date_filed` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `court_tblCourt_id` INTEGER NULL,

    UNIQUE INDEX `cases_tbl_public_id_key`(`public_id`),
    UNIQUE INDEX `cases_tbl_reference_number_key`(`reference_number`),
    UNIQUE INDEX `cases_tbl_case_number_key`(`case_number`),
    INDEX `cases_tbl_court_id_status_idx`(`court_id`, `status`),
    INDEX `cases_tbl_case_stage_idx`(`case_stage`),
    INDEX `cases_tbl_status_idx`(`status`),
    INDEX `cases_tbl_region_id_idx`(`region_id`),
    INDEX `cases_tbl_station_id_idx`(`station_id`),
    INDEX `cases_tbl_created_by_id_idx`(`created_by_id`),
    INDEX `cases_tbl_assigned_to_id_idx`(`assigned_to_id`),
    INDEX `cases_tbl_cluster_id_idx`(`cluster_id`),
    INDEX `cases_tbl_createdAt_idx`(`createdAt`),
    INDEX `cases_tbl_region_id_status_idx`(`region_id`, `status`),
    INDEX `cases_tbl_assigned_to_id_status_idx`(`assigned_to_id`, `status`),
    INDEX `cases_tbl_case_stage_date_filed_idx`(`case_stage`, `date_filed`),
    FULLTEXT INDEX `ft_cases_search`(`case_number`, `reference_number`),
    PRIMARY KEY (`case_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `party_tbl` (
    `party_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `party_level` VARCHAR(191) NULL,
    `name` VARCHAR(191) NOT NULL,
    `id_number` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `party_type` VARCHAR(191) NOT NULL,
    `party_side` VARCHAR(191) NOT NULL,

    INDEX `party_tbl_case_id_idx`(`case_id`),
    INDEX `party_tbl_name_idx`(`name`),
    INDEX `party_tbl_party_type_idx`(`party_type`),
    PRIMARY KEY (`party_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `advocates_tbl` (
    `advocate_id` BIGINT NOT NULL AUTO_INCREMENT,
    `public_id` VARCHAR(191) NOT NULL,
    `full_name` VARCHAR(191) NOT NULL,
    `law_firm` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `is_external` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `advocates_tbl_public_id_key`(`public_id`),
    INDEX `advocates_tbl_advocate_id_idx`(`advocate_id`),
    INDEX `advocates_tbl_full_name_idx`(`full_name`),
    PRIMARY KEY (`advocate_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_advocate_tbl` (
    `case_advocate_id` BIGINT NOT NULL AUTO_INCREMENT,
    `party_id` BIGINT NOT NULL,
    `advocate_id` BIGINT NULL,
    `advocate_name` VARCHAR(191) NULL,
    `law_firm` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `lsk_number` VARCHAR(191) NULL,
    `is_external` BOOLEAN NOT NULL DEFAULT false,

    INDEX `case_advocate_tbl_party_id_idx`(`party_id`),
    INDEX `case_advocate_tbl_advocate_id_idx`(`advocate_id`),
    PRIMARY KEY (`case_advocate_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_financial_tbl` (
    `financial_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NULL,
    `amount_claimed` DECIMAL(18, 2) NOT NULL,
    `amount_awarded` DECIMAL(18, 2) NULL,
    `costs` DECIMAL(18, 2) NULL,
    `saving` DECIMAL(18, 2) NULL,

    UNIQUE INDEX `case_financial_tbl_case_id_key`(`case_id`),
    INDEX `case_financial_tbl_amount_claimed_idx`(`amount_claimed`),
    INDEX `case_financial_tbl_amount_awarded_idx`(`amount_awarded`),
    PRIMARY KEY (`financial_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cluster_tbl` (
    `cluster_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NULL,
    `description` VARCHAR(191) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cluster_tbl_name_key`(`name`),
    UNIQUE INDEX `cluster_tbl_code_key`(`code`),
    PRIMARY KEY (`cluster_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_award_tbl` (
    `award_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `details` VARCHAR(191) NOT NULL,
    `awardedAt` DATETIME(3) NULL,

    INDEX `case_award_tbl_case_id_idx`(`case_id`),
    INDEX `case_award_tbl_awardedAt_idx`(`awardedAt`),
    PRIMARY KEY (`award_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hearing_tbl` (
    `hearing_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `hearing_date` DATETIME(3) NOT NULL,
    `hearing_time` VARCHAR(191) NULL,
    `next_date` DATETIME(3) NULL,
    `next_time` VARCHAR(191) NULL,
    `remarks` VARCHAR(191) NULL,

    INDEX `hearing_tbl_case_id_idx`(`case_id`),
    INDEX `hearing_tbl_hearing_date_idx`(`hearing_date`),
    INDEX `hearing_tbl_next_date_idx`(`next_date`),
    INDEX `hearing_tbl_case_id_hearing_date_idx`(`case_id`, `hearing_date`),
    PRIMARY KEY (`hearing_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attachment_tbl` (
    `attachment_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `title` VARCHAR(191) NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `fileUrl` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NULL,
    `file_type` VARCHAR(191) NULL,
    `file_size` BIGINT NULL,
    `status` ENUM('UNDER_REVIEW', 'FILED', 'REJECTED') NOT NULL DEFAULT 'UNDER_REVIEW',
    `uploaded_by_id` BIGINT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `attachment_tbl_case_id_idx`(`case_id`),
    INDEX `attachment_tbl_category_idx`(`category`),
    INDEX `attachment_tbl_title_idx`(`title`),
    INDEX `attachment_tbl_uploadedAt_idx`(`uploadedAt`),
    PRIMARY KEY (`attachment_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `court_tbl` (
    `court_id` INTEGER NOT NULL AUTO_INCREMENT,
    `court_name` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `court_type` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `court_tbl_court_name_location_key`(`court_name`, `location`),
    PRIMARY KEY (`court_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_activity_tbl` (
    `activity_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `activity_title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `activity_type` VARCHAR(191) NOT NULL,
    `activity_status` ENUM('UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'POSTPONED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING',
    `scheduled_at` DATETIME(3) NULL,
    `completed_at` DATETIME(3) NULL,
    `location` VARCHAR(191) NULL,
    `outcome` TEXT NULL,
    `remarks` TEXT NULL,
    `created_by` BIGINT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `case_activity_tbl_case_id_idx`(`case_id`),
    INDEX `case_activity_tbl_activity_status_scheduled_at_idx`(`activity_status`, `scheduled_at`),
    INDEX `case_activity_tbl_activity_type_idx`(`activity_type`),
    PRIMARY KEY (`activity_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_expense_tbl` (
    `expense_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `expense_title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `expense_type` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `expense_date` DATETIME(3) NOT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'PAID', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `payee_name` VARCHAR(191) NULL,
    `payment_ref` VARCHAR(191) NULL,
    `receipt_number` VARCHAR(191) NULL,
    `receipt_url` VARCHAR(191) NULL,
    `remarks` TEXT NULL,
    `recorded_by` BIGINT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `case_expense_tbl_case_id_idx`(`case_id`),
    INDEX `case_expense_tbl_expense_date_idx`(`expense_date`),
    INDEX `case_expense_tbl_status_idx`(`status`),
    INDEX `case_expense_tbl_expense_type_idx`(`expense_type`),
    PRIMARY KEY (`expense_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rate_limit_tbl` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(255) NOT NULL,
    `count` INTEGER NOT NULL DEFAULT 1,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `rate_limit_tbl_key_key`(`key`),
    INDEX `rate_limit_tbl_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_device_tbl` (
    `device_id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `fingerprint` VARCHAR(255) NOT NULL,
    `user_agent` VARCHAR(500) NULL,
    `ip_address` VARCHAR(100) NULL,
    `last_seen` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_device_tbl_user_id_idx`(`user_id`),
    INDEX `user_device_tbl_fingerprint_idx`(`fingerprint`),
    UNIQUE INDEX `user_device_tbl_user_id_fingerprint_key`(`user_id`, `fingerprint`),
    PRIMARY KEY (`device_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`role_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`permission_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`role_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `station_tbl` ADD CONSTRAINT `station_tbl_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `region_tbl`(`region_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_tbl` ADD CONSTRAINT `user_tbl_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `region_tbl`(`region_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_tbl` ADD CONSTRAINT `user_tbl_station_id_fkey` FOREIGN KEY (`station_id`) REFERENCES `station_tbl`(`station_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `password_reset_tbl` ADD CONSTRAINT `password_reset_tbl_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_log_tbl` ADD CONSTRAINT `event_log_tbl_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_related_case_id_fkey` FOREIGN KEY (`related_case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_cluster_id_fkey` FOREIGN KEY (`cluster_id`) REFERENCES `cluster_tbl`(`cluster_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `region_tbl`(`region_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_station_id_fkey` FOREIGN KEY (`station_id`) REFERENCES `station_tbl`(`station_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_assigned_to_id_fkey` FOREIGN KEY (`assigned_to_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_court_tblCourt_id_fkey` FOREIGN KEY (`court_tblCourt_id`) REFERENCES `court_tbl`(`court_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `party_tbl` ADD CONSTRAINT `party_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_advocate_tbl` ADD CONSTRAINT `case_advocate_tbl_party_id_fkey` FOREIGN KEY (`party_id`) REFERENCES `party_tbl`(`party_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_advocate_tbl` ADD CONSTRAINT `case_advocate_tbl_advocate_id_fkey` FOREIGN KEY (`advocate_id`) REFERENCES `advocates_tbl`(`advocate_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_financial_tbl` ADD CONSTRAINT `case_financial_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_award_tbl` ADD CONSTRAINT `case_award_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hearing_tbl` ADD CONSTRAINT `hearing_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attachment_tbl` ADD CONSTRAINT `attachment_tbl_uploaded_by_id_fkey` FOREIGN KEY (`uploaded_by_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attachment_tbl` ADD CONSTRAINT `attachment_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_activity_tbl` ADD CONSTRAINT `case_activity_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_expense_tbl` ADD CONSTRAINT `case_expense_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_device_tbl` ADD CONSTRAINT `user_device_tbl_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;
