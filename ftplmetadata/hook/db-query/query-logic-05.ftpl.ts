import {LogicSwaggerSetting, LogicSystem_7_0, LogicSystemParam_7_0} from "../entity/7.0/logic-7.0"
import {BasicConfig_7_0} from "../entity/7.0/project-7.0";
import {DataDomainListVO} from "../logic-generator/interface";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryLogicSwaggerFtpl();
}

export class QueryLogicSwaggerFtpl extends DatabaseMetadataHandler {


    in : {
        projectId:  string,
        workId:  string,
        basicConfigs: BasicConfig_7_0[],
    }

    out = {
        logicSwaggerSetting: undefined,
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
         * swagger域名查询
         */
        const logicSwaggerSetting: Array<LogicSwaggerSetting> = await this.ds.query(
            "SELECT " +
            "t0.id, " +
            "t0.code, " +
            "t0.domain_url AS domainUrl " +
            "FROM t_logic_swagger_setting t0 " +
            "WHERE " +
            "is_deleted = '0' " +
            "AND env = 'local' " +
            "AND ((work_id = ? " +
            "AND project_id = ? " +
            "AND is_system = '0') " +
            "OR is_system = '1') ",
            [
                workId,
                projectId
            ]
        );

        this.out.logicSwaggerSetting = logicSwaggerSetting;
    }
}
