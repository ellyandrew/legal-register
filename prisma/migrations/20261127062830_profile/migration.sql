/*
  Warnings:

  - A unique constraint covering the columns `[user_id]` on the table `advocates_tbl` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `advocates_tbl` ADD COLUMN `user_id` BIGINT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `advocates_tbl_user_id_key` ON `advocates_tbl`(`user_id`);

-- AddForeignKey
ALTER TABLE `advocates_tbl` ADD CONSTRAINT `advocates_tbl_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user_tbl`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;
