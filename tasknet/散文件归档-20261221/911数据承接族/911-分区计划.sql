-- 911 分区子表计划（生成器：tasknet/scripts/gen_911_partition_plan.py）
-- 顺序纪律：先月份分区，再 DEFAULT；否则 DEFAULT 非空时新增分区会失败。
-- 执行前请过目；正式库执行需用户单独确认。
BEGIN;

-- ai_run_event_data
CREATE TABLE IF NOT EXISTS ai_run_event_data_2026_12 PARTITION OF ai_run_event_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_01 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_02 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_03 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_04 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_05 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_06 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_07 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_08 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_09 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_10 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_11 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_2027_12 PARTITION OF ai_run_event_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS ai_run_event_data_default PARTITION OF ai_run_event_data DEFAULT;

-- ai_usage_record_data
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2026_12 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_01 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_02 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_03 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_04 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_05 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_06 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_07 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_08 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_09 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_10 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_11 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_2027_12 PARTITION OF ai_usage_record_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS ai_usage_record_data_default PARTITION OF ai_usage_record_data DEFAULT;

-- attendance_entry_data
CREATE TABLE IF NOT EXISTS attendance_entry_data_2026_12 PARTITION OF attendance_entry_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_01 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_02 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_03 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_04 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_05 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_06 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_07 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_08 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_09 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_10 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_11 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_2027_12 PARTITION OF attendance_entry_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS attendance_entry_data_default PARTITION OF attendance_entry_data DEFAULT;

-- audit_event_data
CREATE TABLE IF NOT EXISTS audit_event_data_2026_12 PARTITION OF audit_event_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_01 PARTITION OF audit_event_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_02 PARTITION OF audit_event_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_03 PARTITION OF audit_event_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_04 PARTITION OF audit_event_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_05 PARTITION OF audit_event_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_06 PARTITION OF audit_event_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_07 PARTITION OF audit_event_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_08 PARTITION OF audit_event_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_09 PARTITION OF audit_event_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_10 PARTITION OF audit_event_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_11 PARTITION OF audit_event_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS audit_event_data_2027_12 PARTITION OF audit_event_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS audit_event_data_default PARTITION OF audit_event_data DEFAULT;

-- business_state_event_data
CREATE TABLE IF NOT EXISTS business_state_event_data_2026_12 PARTITION OF business_state_event_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_01 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_02 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_03 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_04 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_05 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_06 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_07 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_08 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_09 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_10 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_11 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_2027_12 PARTITION OF business_state_event_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS business_state_event_data_default PARTITION OF business_state_event_data DEFAULT;

-- command_result_document_data
CREATE TABLE IF NOT EXISTS command_result_document_data_2026_12 PARTITION OF command_result_document_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_01 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_02 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_03 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_04 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_05 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_06 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_07 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_08 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_09 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_10 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_11 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_2027_12 PARTITION OF command_result_document_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS command_result_document_data_default PARTITION OF command_result_document_data DEFAULT;

-- energy_reading_data
CREATE TABLE IF NOT EXISTS energy_reading_data_2026_12 PARTITION OF energy_reading_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_01 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_02 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_03 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_04 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_05 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_06 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_07 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_08 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_09 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_10 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_11 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_2027_12 PARTITION OF energy_reading_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS energy_reading_data_default PARTITION OF energy_reading_data DEFAULT;

-- inventory_txn_line_data
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2026_12 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_01 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_02 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_03 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_04 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_05 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_06 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_07 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_08 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_09 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_10 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_11 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_2027_12 PARTITION OF inventory_txn_line_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS inventory_txn_line_data_default PARTITION OF inventory_txn_line_data DEFAULT;

-- labor_entry_data
CREATE TABLE IF NOT EXISTS labor_entry_data_2026_12 PARTITION OF labor_entry_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_01 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_02 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_03 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_04 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_05 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_06 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_07 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_08 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_09 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_10 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_11 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_2027_12 PARTITION OF labor_entry_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS labor_entry_data_default PARTITION OF labor_entry_data DEFAULT;

-- material_consumption_data
CREATE TABLE IF NOT EXISTS material_consumption_data_2026_12 PARTITION OF material_consumption_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_01 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_02 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_03 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_04 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_05 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_06 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_07 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_08 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_09 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_10 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_11 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_2027_12 PARTITION OF material_consumption_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS material_consumption_data_default PARTITION OF material_consumption_data DEFAULT;

-- offline_origin_event_data
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2026_12 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_01 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_02 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_03 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_04 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_05 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_06 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_07 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_08 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_09 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_10 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_11 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_2027_12 PARTITION OF offline_origin_event_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS offline_origin_event_data_default PARTITION OF offline_origin_event_data DEFAULT;

-- process_measurement_data
CREATE TABLE IF NOT EXISTS process_measurement_data_2026_12 PARTITION OF process_measurement_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_01 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_02 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_03 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_04 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_05 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_06 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_07 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_08 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_09 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_10 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_11 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_2027_12 PARTITION OF process_measurement_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS process_measurement_data_default PARTITION OF process_measurement_data DEFAULT;

-- production_report_line_data
CREATE TABLE IF NOT EXISTS production_report_line_data_2026_12 PARTITION OF production_report_line_data FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_01 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_02 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-02-01') TO ('2027-03-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_03 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-03-01') TO ('2027-04-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_04 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-04-01') TO ('2027-05-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_05 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-05-01') TO ('2027-06-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_06 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-06-01') TO ('2027-07-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_07 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-07-01') TO ('2027-08-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_08 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-08-01') TO ('2027-09-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_09 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-09-01') TO ('2027-10-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_10 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-10-01') TO ('2027-11-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_11 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-11-01') TO ('2027-12-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_2027_12 PARTITION OF production_report_line_data FOR VALUES FROM ('2027-12-01') TO ('2028-01-01');
CREATE TABLE IF NOT EXISTS production_report_line_data_default PARTITION OF production_report_line_data DEFAULT;

COMMIT;

-- 覆盖：13 张父表 × 13 个月分区 + 13 张 DEFAULT
