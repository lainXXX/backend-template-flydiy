import {LogicSystem_7_0,LogicSystemParam_7_0} from "../entity/7.0/logic-7.0"
import {BasicConfig_7_0} from "../entity/7.0/project-7.0";
import {DataDomainListVO} from "../logic-generator/interface";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryLogicFunctionFtpl();
}

export class QueryLogicFunctionFtpl extends DatabaseMetadataHandler {


    in : {
        projectId:  string,
        workId:  string,
        basicConfigs: BasicConfig_7_0[],
    }

    out = {
        sysFunctions: undefined,
        sysFunctionParams: undefined,
        dataDomains: undefined
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig_7_0[],
        }
    }


    async action() {
        await this.queryLogic()
    }
    /**
     * 通过SQL语句获取逻辑相关信息
     */
    async  queryLogic(): Promise<void> {

        // 项目ID
        const projectId = this.in.projectId;

        // 应用ID
        const workId = this.in.workId;

        const basicConfigs: BasicConfig_7_0[] = this.in.basicConfigs;
        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        const databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toLowerCase() : 'mysql';

        /**
         * 系统逻辑信息
         */
        const sysFunctions: Array<LogicSystem_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "logic_type AS logicType, " +
            "type, " +
            "sub_type AS subType, " +
            "name, " +
            "display_name AS displayName, " +
            "path, " +
            "description " +
            "FROM t_logic_system " +
            "WHERE is_deleted = '0'",
            []
        );

        this.out.sysFunctions = sysFunctions;


        /**
         * 系统逻辑出入参信息
         */
        const sysFunctionParams: Array<LogicSystemParam_7_0> = await this.ds.query(
            "SELECT " +
            "t0.id, " +
            "t0.system_id AS systemId, " +
            "t0.parent_id AS parentId, " +
            "t0.name, " +
            "t0.display_name AS displayName, " +
            "t0.is_array AS isArray, " +
            "t0.description, " +
            "t0.sort, " +
            "t0.data_domain_id AS dataDomainId, " +
            "tmp.db_datatype, " +
            "tmp.code_field_type " +
            "FROM t_logic_system_param t0 " +
            "LEFT JOIN (" +
            "   SELECT " +
            "   t1.id AS 'data_domain_id', " +
            "   t3.code_field_type, " +
            "   t4.db_datatype " +
            "   FROM t_data_domain t1 " +
            "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
            "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
            "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
            "ON t0.data_domain_id = tmp.data_domain_id "
        );

        this.out.sysFunctionParams = sysFunctionParams;


        const dataDomains: Array<DataDomainListVO> = await this.ds.query(
            "SELECT " +
            "t0.id, " +
            "t1.code_field_type AS codeFieldType " +
            "FROM t_data_domain t0 " +
            "LEFT JOIN t_domain_code_fieldtype_ref t1 ON t0.datatype_id = t1.datatype_id " +
            "WHERE t0.is_deleted = '0'" +
            "AND ( t0.project_id = ? OR t0.is_sys = 1 )",
            [
                projectId
            ]
        );

        this.out.dataDomains = dataDomains;
    }
}
