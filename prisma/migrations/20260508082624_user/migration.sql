/*
  Warnings:

  - You are about to drop the column `position` on the `user_tbl` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[username]` on the table `user_tbl` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id_est]` on the table `user_tbl` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `username` to the `user_tbl` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `user_tbl` DROP COLUMN `position`,
    ADD COLUMN `id_est` VARCHAR(191) NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `lastSyncedAt` DATETIME(3) NULL,
    ADD COLUMN `passwordSync` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `username` VARCHAR(191) NOT NULL;

-- CreateTable
CREATE TABLE `EmailVerification` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `verified` BOOLEAN NOT NULL DEFAULT false,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `lockedUntil` DATETIME(3) NULL,
    `resendCount` INTEGER NOT NULL DEFAULT 0,
    `lastSentAt` DATETIME(3) NULL,

    INDEX `EmailVerification_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `user_tbl_username_key` ON `user_tbl`(`username`);

-- CreateIndex
CREATE UNIQUE INDEX `user_tbl_id_est_key` ON `user_tbl`(`id_est`);

-- CreateIndex
CREATE INDEX `user_tbl_isActive_idx` ON `user_tbl`(`isActive`);
