import {MD, util} from '@flydiy/sandbox';
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";

export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const sqlInfos: SqlInfo_7_0[] = MD.sqlInfos;
    const sqlParams: SqlParam_7_0[] = MD.sqlParams;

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

export class SqlDTO_7_0 {
    sqlInfo: SqlInfo_7_0;
    sqlInputParams: SqlParam_7_0[];
    sqlOutputParams: SqlParam_7_0[];
}

export class SqlInfo_7_0 {
    id: string; //sqlID
    logicId: string;//逻辑Id
    name: string;//sql编码
    apiType: string;//sql的api类型：SEARCH、FIND_BY_ID、FINDALL
    sqlType: string;//SQL语法类型（COMMON、ADVANCED）
    sqlStatement: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
    className: string;//逻辑类名（用于分不同的Mapper）
}

export class SqlParam_7_0 {
    id: string; //sql参数ID
    sqlId: string;//sqlId
    parentId: string;//父Id
    type: string;//参数类型（入参：INPUT；出参：OUTPUT）
    name: string;//名称
    displayName: string;//中文名
    isArray: string;//是否数组
    dataDomainId: string;//字段类型
    codeFieldType: string;// 代码属性类型
}


export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}


