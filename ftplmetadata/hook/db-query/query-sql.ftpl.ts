import {SqlInfo_7_0, SqlParam_7_0} from "../entity/7.0/sql-7.0";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QuerySqlFtpl();
}

export class QuerySqlFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        workId: string,
    }

    out = {
        sqlInfosDB: undefined,
        sqlParams: undefined

    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            // 应用ID
            workId: MD.project[0].workId as string,
        }
    }


    async action() {
        await this.querySql()
    }

    /**
     * 通过SQL语句获取SQL组件相关信息
     */
    async querySql(): Promise<void> {

        // 项目ID
        const projectId = this.in.projectId;

        // 应用ID
        const workId = this.in.workId;

        /**
         * SQL组件信息
         */
        const sqlInfosDB: Array<SqlInfo_7_0> = await this.ds.query(
            "SELECT " +
            "lsql.id, " +
            "lsql.logic_id AS logicId, " +
            "lsql.name, " +
            "lsql.data_source AS dataSource, " +
            "lsql.api_type AS apiType, " +
            "lsql.sql_type AS sqlType, " +
            "lsql.sql_statement AS sqlStatement, " +
            "lsql.sql_parse_statement AS sqlParseStatement, " +
            "logic.class_name AS className " +
            "FROM t_logic_graphic_sql lsql " +
            "JOIN t_logic logic ON lsql.logic_id = logic.id " +
            "WHERE " +
            "lsql.work_id = ? " +
            "AND lsql.project_id = ? " +
            "AND lsql.is_deleted = '0' " +
            "AND lsql.is_use = '1' " +
            "AND logic.is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        this.out.sqlInfosDB = sqlInfosDB;

        /**
         * SQL组件出入参信息
         */
        const sqlParams: Array<SqlParam_7_0> = await this.ds.query(
            "SELECT " +
            "t0.id, " +
            "t0.parent_id AS parentId, " +
            "t0.sql_id AS sqlId, " +
            "t0.type, " +
            "t0.name, " +
            "t0.display_name AS displayName, " +
            "t0.is_array AS isArray, " +
            "t0.data_domain_id AS dataDomainId, " +
            "t0.is_deleted, " +
            "tmp.db_datatype, " +
            "tmp.code_field_type AS codeFieldType " +
            "FROM t_logic_graphic_sql_param t0 " +
            "LEFT JOIN (" +
            "   SELECT " +
            "   t1.code AS 'data_domain_id', " +
            "   t3.code_field_type, " +
            "   t4.db_datatype " +
            "   FROM t_data_domain t1 " +
            "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
            "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
            "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
            "ON t0.data_domain_id = tmp.data_domain_id " +
            "WHERE " +
            "t0.is_deleted = '0' " +
            "AND t0.sql_id in (" +
            "   SELECT " +
            "   id " +
            "   FROM t_logic_graphic_sql t5 " +
            "   WHERE " +
            "   t5.work_id = ? " +
            "   AND t5.project_id = ? " +
            "   AND t5.is_deleted = '0')" +
            "   GROUP BY t0.id",
            [
                workId,
                projectId
            ]
        );

        this.out.sqlParams = sqlParams;

    }
}
