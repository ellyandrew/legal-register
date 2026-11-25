-- AlterTable
ALTER TABLE `advocates_tbl` MODIFY `phone` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `cases_tbl` ADD COLUMN `case_code_id` INTEGER NULL,
    ADD COLUMN `division_id` INTEGER NULL,
    MODIFY `case_stage` ENUM('DRAFT', 'PENDING', 'EDIT', 'FILED', 'MENTION', 'HEARING', 'JUDGMENT', 'RULING', 'CLOSED') NOT NULL DEFAULT 'DRAFT';

-- CreateTable
CREATE TABLE `court_divisions_tbl` (
    `division_id` INTEGER NOT NULL AUTO_INCREMENT,
    `division_name` VARCHAR(191) NOT NULL,
    `court_type` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `court_divisions_tbl_division_name_court_type_key`(`division_name`, `court_type`),
    PRIMARY KEY (`division_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `case_codes_tbl` (
    `case_code_id` INTEGER NOT NULL AUTO_INCREMENT,
    `case_code` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `court_type` VARCHAR(191) NOT NULL,
    `division_id` INTEGER NULL,

    UNIQUE INDEX `case_codes_tbl_case_code_key`(`case_code`),
    PRIMARY KEY (`case_code_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `court_divisions_tbl`(`division_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_case_code_id_fkey` FOREIGN KEY (`case_code_id`) REFERENCES `case_codes_tbl`(`case_code_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_codes_tbl` ADD CONSTRAINT `case_codes_tbl_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `court_divisions_tbl`(`division_id`) ON DELETE SET NULL ON UPDATE CASCADE;
