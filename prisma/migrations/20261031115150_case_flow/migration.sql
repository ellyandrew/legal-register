/*
  Warnings:

  - A unique constraint covering the columns `[party_id,advocate_id]` on the table `case_advocate_tbl` will be added. If there are existing duplicate values, this will fail.
  - Made the column `cluster_id` on table `cases_tbl` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `case_advocate_tbl` DROP FOREIGN KEY `case_advocate_tbl_party_id_fkey`;

-- DropForeignKey
ALTER TABLE `cases_tbl` DROP FOREIGN KEY `cases_tbl_cluster_id_fkey`;

-- AlterTable
ALTER TABLE `cases_tbl` MODIFY `case_stage` ENUM('DRAFT', 'PENDING', 'EDIT', 'FILED', 'MENTION', 'HEARING', 'JUDGMENT', 'CLOSED') NOT NULL DEFAULT 'DRAFT',
    MODIFY `status` ENUM('DRAFT', 'ACTIVE_PRE_TRIAL', 'ACTIVE_HEARING', 'ACTIVE_AWAITING_JUDGMENT', 'AWAITING_SETTLEMENT', 'SETTLED', 'JUDGMENT_WON', 'JUDGMENT_LOST', 'APPEAL_FILED', 'CLOSED') NOT NULL DEFAULT 'DRAFT',
    MODIFY `cluster_id` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `party_tbl` ADD COLUMN `is_initiator` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `is_kws` BOOLEAN NOT NULL DEFAULT false,
    MODIFY `id_number` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `case_advocate_tbl_party_id_advocate_id_key` ON `case_advocate_tbl`(`party_id`, `advocate_id`);

-- CreateIndex
CREATE INDEX `party_tbl_id_number_idx` ON `party_tbl`(`id_number`);

-- AddForeignKey
ALTER TABLE `cases_tbl` ADD CONSTRAINT `cases_tbl_cluster_id_fkey` FOREIGN KEY (`cluster_id`) REFERENCES `cluster_tbl`(`cluster_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `case_advocate_tbl` ADD CONSTRAINT `case_advocate_tbl_party_id_fkey` FOREIGN KEY (`party_id`) REFERENCES `party_tbl`(`party_id`) ON DELETE CASCADE ON UPDATE CASCADE;
