import {MD, util} from '@flydiy/sandbox';
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";
import {
    SqlInfo_7_0,
    SqlDTO_7_0,
    SqlParam_7_0
}from "./entity/7.0/sql-7.0"
export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const sqlInfos = MD.sqlInfos;
    const sqlParams = MD.sqlParams;

    //sql元数据数组
    const sqls: SqlDTO_7_0[] = [];

    //sql
    for (const sqlInfo of sqlInfos) {

        const sql = new SqlDTO_7_0();
        sql.sqlInfo = sqlInfo;

        //入参
        const sqlInputParams = getSqlInputParams(sqlParams, sqlInfo.id);
        sql.sqlInputParams = sqlInputParams;
        //出参
        const sqlOutputParams = getSqlOutputParams(sqlParams, sqlInfo.id)
        sql.sqlOutputParams = sqlOutputParams;

        sqls.push(sql);

    }

    //按照逻辑类名分组
    const res = sqls.reduce((result, item) => {
        let index = result.findIndex((it) => it.className == item.sqlInfo.className);
        if (index == -1) {
            result.push({
                className: item.sqlInfo.className,
                details: [item]
            });
        } else {
            result[index].details.push(item);
        }
        return result;
    }, []);

    MD.setValue('sqlInfos', res);

}


/**
 * 获取sql入参
 * @param sqlParams
 * @param sqlId
 */
function getSqlInputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
    const sqlParamArray: SqlParam_7_0[] = [];
    for (const sqlParam of sqlParams) {
        if (sqlParam.sqlId === sqlId && sqlParam.type === 'INPUT') {
            sqlParamArray.push(sqlParam);
        }
    }
    return sqlParamArray;
}

/**
 * 获取sql出参
 * @param sqlParams
 * @param sqlId
 */
function getSqlOutputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
    const sqlParamArray: SqlParam_7_0[] = [];
    for (const sqlParam of sqlParams) {
        if (sqlParam.sqlId === sqlId && sqlParam.type === 'OUTPUT') {
            sqlParamArray.push(sqlParam);
        }
    }
    return sqlParamArray;
}




export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}


