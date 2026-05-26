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
    `full_name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `position` VARCHAR(191) NULL,
    `region_id` INTEGER NULL,
    `station_id` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `user_tbl_email_key`(`email`),
    INDEX `user_tbl_region_id_idx`(`region_id`),
    INDEX `user_tbl_station_id_idx`(`station_id`),
    INDEX `user_tbl_full_name_idx`(`full_name`),
    INDEX `user_tbl_createdAt_idx`(`createdAt`),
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
    `entity` ENUM('ACTIVITY', 'CASE') NOT NULL,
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
CREATE TABLE `cases_tbl` (
    `case_id` BIGINT NOT NULL AUTO_INCREMENT,
    `reference_number` VARCHAR(191) NOT NULL,
    `case_number` VARCHAR(191) NOT NULL,
    `primary_party` VARCHAR(191) NOT NULL,
    `case_type` ENUM('LITIGATION_CASE', 'WILDLIFE_DAMAGE_CLAIM') NOT NULL,
    `incident_type` ENUM('CROP_DESTRUCTION', 'LIVESTOCK_PREDATION', 'HUMAN_INJURY', 'HUMAN_FATALITY', 'PROPERTY_DAMAGE') NULL,
    `wildlife_species` VARCHAR(191) NULL,
    `nature_of_claim` VARCHAR(191) NULL,
    `claimant_id` VARCHAR(191) NULL,
    `cause_of_action` VARCHAR(191) NULL,
    `case_stage` ENUM('FILED', 'MENTION', 'HEARING', 'JUDGMENT', 'CLOSED') NOT NULL DEFAULT 'FILED',
    `status` ENUM('ACTIVE_PRE_TRIAL', 'ACTIVE_HEARING', 'ACTIVE_AWAITING_JUDGMENT', 'AWAITING_SETTLEMENT', 'SETTLED', 'JUDGMENT_WON', 'JUDGMENT_LOST', 'APPEAL_FILED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE_PRE_TRIAL',
    `cluster_id` INTEGER NULL,
    `region_id` INTEGER NOT NULL,
    `station_id` INTEGER NOT NULL,
    `created_by_id` BIGINT NOT NULL,
    `assigned_to_id` BIGINT NULL,
    `court_level` ENUM('SMALL_CLAIMS_COURT', 'MAGISTRATES_COURT', 'HIGH_COURT', 'COURT_OF_APPEAL', 'SUPREME_COURT', 'NATIONAL_ENVIRONMENTAL_TRIBUNAL') NULL,
    `court_station` VARCHAR(191) NULL,
    `date_filed` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cases_tbl_reference_number_key`(`reference_number`),
    UNIQUE INDEX `cases_tbl_case_number_key`(`case_number`),
    INDEX `cases_tbl_case_type_idx`(`case_type`),
    INDEX `cases_tbl_case_stage_idx`(`case_stage`),
    INDEX `cases_tbl_status_idx`(`status`),
    INDEX `cases_tbl_region_id_idx`(`region_id`),
    INDEX `cases_tbl_station_id_idx`(`station_id`),
    INDEX `cases_tbl_created_by_id_idx`(`created_by_id`),
    INDEX `cases_tbl_assigned_to_id_idx`(`assigned_to_id`),
    INDEX `cases_tbl_cluster_id_idx`(`cluster_id`),
    INDEX `cases_tbl_court_level_idx`(`court_level`),
    INDEX `cases_tbl_createdAt_idx`(`createdAt`),
    INDEX `cases_tbl_case_type_status_idx`(`case_type`, `status`),
    INDEX `cases_tbl_region_id_status_idx`(`region_id`, `status`),
    INDEX `cases_tbl_assigned_to_id_status_idx`(`assigned_to_id`, `status`),
    INDEX `cases_tbl_case_stage_date_filed_idx`(`case_stage`, `date_filed`),
    INDEX `idx_cases_primary_party`(`primary_party`),
    FULLTEXT INDEX `ft_cases_search`(`case_number`, `reference_number`, `primary_party`),
    PRIMARY KEY (`case_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `party_tbl` (
    `party_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('PLAINTIFF', 'DEFENDANT') NOT NULL,

    INDEX `party_tbl_case_id_idx`(`case_id`),
    INDEX `party_tbl_name_idx`(`name`),
    INDEX `party_tbl_type_idx`(`type`),
    PRIMARY KEY (`party_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `advocate_tbl` (
    `advocate_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `side` ENUM('PLAINTIFF', 'DEFENDANT') NOT NULL,

    INDEX `advocate_tbl_case_id_idx`(`case_id`),
    INDEX `advocate_tbl_name_idx`(`name`),
    INDEX `advocate_tbl_side_idx`(`side`),
    PRIMARY KEY (`advocate_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CaseFinancial` (
    `financial_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NULL,
    `amount_claimed` DECIMAL(18, 2) NOT NULL,
    `amount_awarded` DECIMAL(18, 2) NULL,
    `costs` DECIMAL(18, 2) NULL,
    `saving` DECIMAL(18, 2) NULL,

    UNIQUE INDEX `CaseFinancial_case_id_key`(`case_id`),
    INDEX `CaseFinancial_amount_claimed_idx`(`amount_claimed`),
    INDEX `CaseFinancial_amount_awarded_idx`(`amount_awarded`),
    PRIMARY KEY (`financial_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cluster_tbl` (
    `cluster_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `cluster_tbl_name_key`(`name`),
    PRIMARY KEY (`cluster_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CaseAward` (
    `award_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `details` VARCHAR(191) NOT NULL,
    `awardedAt` DATETIME(3) NULL,

    INDEX `CaseAward_case_id_idx`(`case_id`),
    INDEX `CaseAward_awardedAt_idx`(`awardedAt`),
    PRIMARY KEY (`award_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hearing_tbl` (
    `hearing_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `hearing_date` DATETIME(3) NOT NULL,
    `next_date` DATETIME(3) NULL,
    `notes` VARCHAR(191) NULL,

    INDEX `hearing_tbl_case_id_idx`(`case_id`),
    INDEX `hearing_tbl_hearing_date_idx`(`hearing_date`),
    INDEX `hearing_tbl_next_date_idx`(`next_date`),
    INDEX `hearing_tbl_case_id_hearing_date_idx`(`case_id`, `hearing_date`),
    PRIMARY KEY (`hearing_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Attachment` (
    `attachment_id` BIGINT NOT NULL AUTO_INCREMENT,
    `case_id` BIGINT NOT NULL,
    `fileName` VARCHAR(191) NOT NULL,
    `fileUrl` VARCHAR(191) NOT NULL,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Attachment_case_id_idx`(`case_id`),
    INDEX `Attachment_uploadedAt_idx`(`uploadedAt`),
    PRIMARY KEY (`attachment_id`)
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
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_cluster_id_fkey` FOREIGN KEY (`cluster_id`) REFERENCES `cluster_tbl`(`cluster_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `region_tbl`(`region_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_station_id_fkey` FOREIGN KEY (`station_id`) REFERENCES `station_tbl`(`station_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_assigned_to_id_fkey` FOREIGN KEY (`assigned_to_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `party_tbl` ADD CONSTRAINT `party_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `advocate_tbl` ADD CONSTRAINT `advocate_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CaseFinancial` ADD CONSTRAINT `CaseFinancial_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CaseAward` ADD CONSTRAINT `CaseAward_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hearing_tbl` ADD CONSTRAINT `hearing_tbl_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Attachment` ADD CONSTRAINT `Attachment_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `cases_tbl`(`case_id`) ON DELETE CASCADE ON UPDATE CASCADE;
