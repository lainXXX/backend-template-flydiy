--liquibase formatted sql

--changeset admin:upgrade-7.0.4-001
CREATE TABLE IF NOT EXISTS t_app_sequence_info (
id BIGINT AUTO_INCREMENT NOT NULL,
created_by VARCHAR ( 64 ) NOT NULL COMMENT '创建人',
created_date datetime NOT NULL COMMENT '创建时间',
last_modified_by VARCHAR ( 64 ) NOT NULL COMMENT '最后更新人',
last_modified_date datetime NOT NULL COMMENT '最后更新时间',
work_id VARCHAR ( 32 ) NOT NULL COMMENT '应用id',
project_code VARCHAR ( 50 ) NOT NULL COMMENT '模块编码',
table_name VARCHAR ( 50 ) NOT NULL COMMENT '表名',
column_name VARCHAR ( 50 ) NOT NULL COMMENT '字段名',
rule VARCHAR ( 50 ) NOT NULL COMMENT '规则',
type VARCHAR ( 30 ) NOT NULL COMMENT '类型',
start_value VARCHAR ( 50 ) NULL COMMENT '起始值',
step INT NULL COMMENT '步长',
limit_value BIGINT NULL COMMENT '限制最大最小值',
len INT NULL COMMENT '长度',
current_value VARCHAR ( 50 ) NOT NULL COMMENT '当前序列值',
CONSTRAINT PK_T_APP_SEQUENCE_INFO PRIMARY KEY ( id ) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 0 CHARACTER SET = utf8 COLLATE = utf8_general_ci COMMENT = '序列号信息表' ROW_FORMAT = Dynamic;

