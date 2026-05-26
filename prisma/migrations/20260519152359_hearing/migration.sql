/*
  Warnings:

  - You are about to drop the column `notes` on the `hearing_tbl` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `hearing_tbl` DROP COLUMN `notes`,
    ADD COLUMN `hearing_time` VARCHAR(191) NULL,
    ADD COLUMN `next_time` VARCHAR(191) NULL,
    ADD COLUMN `remarks` VARCHAR(191) NULL;
