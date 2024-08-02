import {SqlDTO_7_0, SqlParam_7_0} from "./entity/7.0/sql-7.0"
import {MainHandler} from "../handler.interface";

export function register() {
    return new InitSql();
}

export class InitSql extends MainHandler {


    in: {
        sqlInfosDB: any,
        sqlParams: any,
    }

    out = {
        sqlInfos: undefined

    };

    init(MD: any) {
        this.in = {
            sqlInfosDB: MD.sqlInfosDB,
            sqlParams: MD.sqlParams,
        }
    }

    async action() {

        const sqlInfosDB = this.in.sqlInfosDB;
        const sqlParams = this.in.sqlParams;

        //sql元数据数组
        const sqls: SqlDTO_7_0[] = [];

        //sql
        for (const sqlInfo of sqlInfosDB) {

            const sql = new SqlDTO_7_0();
            sql.sqlInfo = sqlInfo;

            //入参
            const sqlInputParams = this.getSqlInputParams(sqlParams, sqlInfo.id);
            sql.sqlInputParams = sqlInputParams;
            //出参
            const sqlOutputParams = this.getSqlOutputParams(sqlParams, sqlInfo.id)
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

        this.out.sqlInfos = res;

    }


    /**
     * 获取sql入参
     * @param sqlParams
     * @param sqlId
     */
    private getSqlInputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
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
    private getSqlOutputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
        const sqlParamArray: SqlParam_7_0[] = [];
        for (const sqlParam of sqlParams) {
            if (sqlParam.sqlId === sqlId && sqlParam.type === 'OUTPUT') {
                sqlParamArray.push(sqlParam);
            }
        }
        return sqlParamArray;
    }
}


