-- AlterTable
ALTER TABLE `advocates_tbl` ADD COLUMN `has_access` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `advocate_region_tbl` (
    `advocate_region_id` BIGINT NOT NULL AUTO_INCREMENT,
    `advocate_id` BIGINT NOT NULL,
    `region_id` INTEGER NOT NULL,

    INDEX `advocate_region_tbl_advocate_id_idx`(`advocate_id`),
    INDEX `advocate_region_tbl_region_id_idx`(`region_id`),
    UNIQUE INDEX `advocate_region_tbl_advocate_id_region_id_key`(`advocate_id`, `region_id`),
    PRIMARY KEY (`advocate_region_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `advocates_tbl_is_external_is_active_idx` ON `advocates_tbl`(`is_external`, `is_active`);

-- AddForeignKey
ALTER TABLE `advocate_region_tbl` ADD CONSTRAINT `advocate_region_tbl_advocate_id_fkey` FOREIGN KEY (`advocate_id`) REFERENCES `advocates_tbl`(`advocate_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `advocate_region_tbl` ADD CONSTRAINT `advocate_region_tbl_region_id_fkey` FOREIGN KEY (`region_id`) REFERENCES `region_tbl`(`region_id`) ON DELETE CASCADE ON UPDATE CASCADE;
