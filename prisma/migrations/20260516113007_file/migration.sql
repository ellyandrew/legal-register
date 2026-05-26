-- AlterTable
ALTER TABLE `attachment` ADD COLUMN `file_size` VARCHAR(191) NULL,
    ADD COLUMN `file_type` VARCHAR(191) NULL,
    ADD COLUMN `uploaded_by_id` BIGINT NULL;

-- CreateIndex
CREATE INDEX `Attachment_category_idx` ON `Attachment`(`category`);

-- CreateIndex
CREATE INDEX `Attachment_title_idx` ON `Attachment`(`title`);

-- AddForeignKey
ALTER TABLE `Attachment` ADD CONSTRAINT `Attachment_uploaded_by_id_fkey` FOREIGN KEY (`uploaded_by_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;
