/*
  Warnings:

  - You are about to alter the column `file_size` on the `attachment` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `BigInt`.

*/
-- AlterTable
ALTER TABLE `attachment` MODIFY `file_size` BIGINT NULL;
