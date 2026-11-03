/*
  Warnings:

  - A unique constraint covering the columns `[case_id,party_type,party_level]` on the table `party_tbl` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `party_tbl_case_id_party_type_party_level_key` ON `party_tbl`(`case_id`, `party_type`, `party_level`);
