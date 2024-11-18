import {LogicVariable_7_0} from "../entity/7.0/logic-7.0"
import {BasicConfig} from "../entity/project";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryLogicVariableFtpl();
}

export class QueryLogicVariableFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        workId: string,
        basicConfigs: BasicConfig[],
    }

    out = {
        logicVariables: undefined,
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig[],
        }
    }


    async action() {
        await this.queryLogic()
    }

    /**
     * 通过SQL语句获取逻辑相关信息
     */
    async queryLogic(): Promise<void> {

        // 项目ID
        const projectId = this.in.projectId;

        // 应用ID
        const workId = this.in.workId;

        const basicConfigs: BasicConfig[] = this.in.basicConfigs;
        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        const databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toLowerCase() : 'mysql';

        /**
         * 逻辑变量信息
         */
        const logicVariables: Array<LogicVariable_7_0> = await this.ds.query(
            "SELECT " +
            "t0.id, " +
            "t0.work_id AS workId, " +
            "t0.project_id AS projectId, " +
            "t0.logic_id AS logicId, " +
            "t0.parent_id AS parentId, " +
            "t0.name, " +
            "t0.display_name AS displayName, " +
            "t0.is_array AS isArray, " +
            "t0.description, " +
            "t0.sort, " +
            "t0.ref_param_type AS refParamType, " +
            "t0.ref_object_type AS refObjectType, " +
            "t0.ref_object_id AS refObjectId, " +
            "t0.node_id AS nodeId, " +
            "t0.is_custom AS isCustom, " +
            "t0.data_domain_id AS dataDomainId, " +
            "t0.field_type AS fieldType, " +
            "t0.data_type AS dataType, " +
            "tmp.db_datatype, " +
            "tmp.code_field_type AS codeFieldType " +
            "FROM t_logic_variable t0 " +
            "LEFT JOIN (" +
            "   SELECT " +
            "   t1.id as 'data_domain_id', " +
            "   t3.code_field_type, " +
            "   t4.db_datatype " +
            "   FROM t_data_domain t1 " +
            "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
            "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
            "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
            "ON t0.data_domain_id = tmp.data_domain_id " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND  is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        this.out.logicVariables = logicVariables;
    }
}
