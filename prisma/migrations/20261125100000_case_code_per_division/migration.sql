DROP INDEX `case_codes_tbl_case_code_key` ON `case_codes_tbl`;

CREATE UNIQUE INDEX `case_codes_tbl_division_id_case_code_key`
ON `case_codes_tbl`(`division_id`, `case_code`);

INSERT IGNORE INTO `permissions` (`key`, `description`) VALUES
    ('CREATE_CASE_CODE', 'Create case codes for court divisions'),
    ('VIEW_CASE_CODES', 'View case codes for court divisions'),
    ('UPDATE_CASE_CODE', 'Update case codes for court divisions'),
    ('DELETE_CASE_CODE', 'Delete case codes for court divisions');
