/*
  Warnings:

  - You are about to drop the column `incident_type` on the `cases_tbl` table. All the data in the column will be lost.
  - You are about to drop the column `nature_of_claim` on the `cases_tbl` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `cases_tbl` DROP FOREIGN KEY `cases_tbl_court_id_fkey`;

-- AlterTable
ALTER TABLE `cases_tbl` DROP COLUMN `incident_type`,
    DROP COLUMN `nature_of_claim`,
    MODIFY `court_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_court_id_fkey` FOREIGN KEY (`court_id`) REFERENCES `court_tbl`(`court_id`) ON DELETE SET NULL ON UPDATE CASCADE;
