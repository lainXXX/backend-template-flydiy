import {DatabaseMetadataHandler} from "../../handler.interface";
import {Option_Data_8_0, Option_Data_V2, Option_Type_8_0, Option_Type_V2} from "../entity/8.0/option-8.0";

export function register() {
    return new QueryOptionFtpl();
}

export class QueryOptionFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        workId: string,
    }

    out = {
        optionList: undefined
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
        }
    }


    async action() {
        await this.queryOption()
    }

    /**
     * 通过SQL语句获取数据表模型相关信息
     */
    async queryOption(): Promise<void> {

        // 应用ID
        const workId = this.in.workId;

        /**
         * 获取数据表模型元数据
         */
        const optionTypeList: Array<Option_Type_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.code, " +
            "t1.name, " +
            "t1.sub_type AS subType, " +
            "t1.data_type AS dataType " +
            "FROM t_dict_type t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.is_deleted = '0' " +
            "AND t1.type = 'DICT_TYPE';",
            [
                workId
            ]
        );

        /**
         * 获取数据表模型元数据
         */
        const optionDataList: Array<Option_Data_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.code, " +
            "t1.name, " +
            "t1.description, " +
            "t1.dict_type_id AS optionTypeId " +
            "FROM t_dict_data t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.code != 'root' " +
            "AND t1.is_deleted = '0';",
            [
                workId
            ]
        );

        const optionList: Array<Option_Type_8_0> = [];

        if (optionTypeList && optionTypeList.length > 0) {
            for (const optionType of optionTypeList) {

                const option: Option_Type_8_0 = new Option_Type_8_0();
                option.id = optionType.id;
                option.code = optionType.code;
                option.name = optionType.name;
                option.subType = optionType.subType;
                option.dataType = optionType.dataType;

                const optionDataListByType: Array<Option_Data_V2> = optionDataList.filter(item => item.optionTypeId === optionType.id);

                if (optionDataListByType && optionDataListByType.length > 0) {
                    const optionDataListByType_8_0: Array<Option_Data_V2> = [];
                    for (const optionData of optionDataListByType) {
                        const data = new Option_Data_8_0();
                        data.id = optionData.id;
                        data.code = optionData.code;
                        data.name = optionData.name;
                        data.optionTypeId = optionData.optionTypeId;
                        data.description = optionData.description;
                        optionDataListByType_8_0.push(data);
                    }
                    option.optionDataList = optionDataListByType_8_0;
                }
                optionList.push(option)

            }
        }

        this.out.optionList = optionList;

    }
}
