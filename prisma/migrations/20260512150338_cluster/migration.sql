/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `cluster_tbl` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `cluster_tbl` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `cluster_tbl` ADD COLUMN `code` VARCHAR(191) NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `updated_at` DATETIME(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `cluster_tbl_code_key` ON `cluster_tbl`(`code`);
