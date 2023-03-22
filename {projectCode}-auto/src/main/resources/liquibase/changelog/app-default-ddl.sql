--liquibase formatted sql

--changeset admin:upgrade-7.0.4-001
CREATE TABLE IF NOT EXISTS `t_app_sequence_rule`  (
`id` bigint(20) NOT NULL AUTO_INCREMENT,
`created_by` VARCHAR ( 64 ) NOT NULL COMMENT '创建人',
`created_date` datetime NOT NULL COMMENT '创建时间',
`last_modified_by` VARCHAR ( 64 ) NOT NULL COMMENT '最后更新人',
`last_modified_date` datetime NOT NULL COMMENT '最后更新时间',
`work_id` VARCHAR ( 32 ) NOT NULL COMMENT '应用id',
`project_id` VARCHAR ( 32 ) NOT NULL COMMENT '模块id',
`table_name` VARCHAR ( 50 ) NOT NULL COMMENT '表名',
`column_name` VARCHAR ( 50 ) NOT NULL COMMENT '字段名',
`rule_content` VARCHAR ( 100 ) NOT NULL COMMENT '序列号规则',
CONSTRAINT PK_T_APP_SEQUENCE_RULE PRIMARY KEY ( id ) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 0 CHARACTER SET = utf8 COLLATE = utf8_general_ci COMMENT = '序列号规则表' ROW_FORMAT = Dynamic;

CREATE TABLE IF NOT EXISTS `t_app_sequence_config`  (
`id` bigint(20) NOT NULL AUTO_INCREMENT,
`created_by` VARCHAR ( 64 ) NOT NULL COMMENT '创建人',
`created_date` datetime NOT NULL COMMENT '创建时间',
`last_modified_by` VARCHAR ( 64 ) NOT NULL COMMENT '最后更新人',
`last_modified_date` datetime NOT NULL COMMENT '最后更新时间',
`work_id` VARCHAR ( 32 ) NOT NULL COMMENT '应用id',
`project_id` VARCHAR ( 32 ) NOT NULL COMMENT '模块id',
`table_name` VARCHAR ( 50 ) NOT NULL COMMENT '表名',
`column_name` VARCHAR ( 50 ) NOT NULL COMMENT '列名',
`sequence_type` VARCHAR ( 20 ) DEFAULT '1' NOT NULL COMMENT '序列号类型',
`sequence_size` INT NULL COMMENT '序列号大小',
`sequence_number` BIGINT NULL COMMENT '序号',
`sequence_step` INT NULL COMMENT '序列号步长',
`date_record` VARCHAR ( 100 ) NULL COMMENT '日期记录',
CONSTRAINT PK_T_APP_SEQUENCE_CONFIG PRIMARY KEY ( id ) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 0 CHARACTER SET = utf8 COLLATE = utf8_general_ci COMMENT = '序列号配置表' ROW_FORMAT = Dynamic;
