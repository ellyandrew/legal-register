/*
  Warnings:

  - You are about to drop the column `court_tblCourt_id` on the `cases_tbl` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `cases_tbl` DROP FOREIGN KEY `cases_tbl_court_tblCourt_id_fkey`;

-- DropIndex
DROP INDEX `cases_tbl_court_tblCourt_id_fkey` ON `cases_tbl`;

-- AlterTable
ALTER TABLE `cases_tbl` DROP COLUMN `court_tblCourt_id`;

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_court_id_fkey` FOREIGN KEY (`court_id`) REFERENCES `court_tbl`(`court_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
