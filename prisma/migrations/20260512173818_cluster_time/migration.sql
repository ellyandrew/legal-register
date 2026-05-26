/*
  Warnings:

  - You are about to drop the column `created_at` on the `cluster_tbl` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `cluster_tbl` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `cluster_tbl` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `cluster_tbl` DROP COLUMN `created_at`,
    DROP COLUMN `updated_at`,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL;
