import {DatabaseMetadataHandler} from "../../handler.interface";
import {LocalProjectProperties, LowCodeConfig_7_0, ShardingProjectProperties} from "../entity/7.0/project-7.0";

export function register() {
    return new QueryProjectConfigFtpl();
}

export class QueryProjectConfigFtpl extends DatabaseMetadataHandler {


    in : {
        projectId: string
    }

    out = {
        localProjectProperties: undefined,
        shardingProjectProperties: undefined,
        lowcodeConfigs: undefined
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
        }
    }


    async action() {
        await this.queryProject(this.in.projectId)
    }


    // private projectId: string;
    // init = () => {
    //     this.projectId = MD.projectId as string
    // }
    // output = (): { [key: string]: Property } => {
    //     return Property.setObject(this.outputObj);
    // }


    /**
     * 通过SQL语句获取项目相关信息
     */
    async queryProject(projectId: string): Promise<void> {

        /**
         * 获取低代码相关配置
         */
        const lowcodeConfigs: Array<LowCodeConfig_7_0> = await this.ds.query(
            // k,v
            "SELECT " +
            "REPLACE(k,'template.','') k, v " +
            "FROM t_config " +
            "WHERE " +
            "namespace in ('common','server') " +
            "AND  is_deleted = '0' " +
            "AND (env = 'dev' OR env is null)",
            []
        );

        this.out.lowcodeConfigs = lowcodeConfigs;

        /**
         * 获取项目配置
         */
        const localProjectProperties: Array<LocalProjectProperties> = await this.ds.query(
            "SELECT " +
            "property_key as propertyKey," +
            "property_value as propertyValue," +
            "description " +
            "FROM t_environment_config " +
            "WHERE " +
            "type = 'CONFIG' " +
            "AND env = 'local' " +
            "AND is_deleted = '0' " +
            "AND project_id = ?",
            [
                projectId
            ]
        );

        this.out.localProjectProperties = localProjectProperties;

        /**
         * 获取分库分表环境项目配置
         */
        const shardingProjectProperties: Array<ShardingProjectProperties> = await this.ds.query(
            "SELECT " +
            "property_key as propertyKey," +
            "property_value as propertyValue," +
            "description " +
            "FROM t_environment_config " +
            "WHERE " +
            "type = 'CONFIG' " +
            "AND namespace = 'sharding' " +
            "AND is_deleted = '0' " +
            "AND remarks is not null " +
            "AND project_id = ?",
            [
                projectId
            ]
        );

        this.out.shardingProjectProperties = shardingProjectProperties;

    }


}

