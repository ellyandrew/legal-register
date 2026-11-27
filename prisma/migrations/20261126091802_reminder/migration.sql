-- CreateTable
CREATE TABLE `case_activity_reminder_tbl` (
    `reminder_id` BIGINT NOT NULL AUTO_INCREMENT,
    `activity_id` BIGINT NOT NULL,
    `reminder_type` VARCHAR(191) NOT NULL DEFAULT '24_HOURS',
    `event_scheduled_at` DATETIME(3) NOT NULL,
    `recipient_user_id` BIGINT NULL,
    `recipient_email` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `attempt_count` INTEGER NOT NULL DEFAULT 0,
    `sent_at` DATETIME(3) NULL,
    `last_error` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `case_activity_reminder_tbl_status_created_at_idx`(`status`, `created_at`),
    UNIQUE INDEX `case_activity_reminder_tbl_activity_id_reminder_type_event_s_key`(`activity_id`, `reminder_type`, `event_scheduled_at`),
    PRIMARY KEY (`reminder_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `case_activity_reminder_tbl` ADD CONSTRAINT `case_activity_reminder_tbl_activity_id_fkey` FOREIGN KEY (`activity_id`) REFERENCES `case_activity_tbl`(`activity_id`) ON DELETE CASCADE ON UPDATE CASCADE;
