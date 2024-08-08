import {util} from '@flydiy/sandbox';
import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";

import {
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicSystem_7_0,
    LogicSystemParam_7_0,
    LogicVariable_7_0
} from "./entity/7.0/logic-7.0"
import {SqlInfo_7_0, SqlParam_7_0} from "./entity/7.0/sql-7.0";
import {Model_7_0, ModelColumn_7_0} from "./entity/7.0/model-7.0";
import {TableInfo_6_0} from "./entity/6.0/model-6.0";

export type TableMap = { [modelId: string]: TableInfo_6_0 }
export type ModelMap = { [modelId: string]: Model_7_0 }
export type ModelColumnMap = { [modelId: string]: ModelColumn_7_0 }
export type LogicInfoMap = { [modelId: string]: LogicInfo_7_0 }

export function register() {
    return new InitLogicIterator();
}

export class InitLogicIterator extends MainIteratorHandler<string, LogicInfo_7_0[], LogicOption> {


    in: {
        logicInfos: LogicInfo_7_0[],
        logicInputParams: LogicInputParam_7_0[],
        logicOutputParams: LogicOutputParam_7_0[],
        logicVariables: LogicVariable_7_0[],
        sqlInfos: SqlInfo_7_0[],
        sqlParams: SqlParam_7_0[],
        sysFunctions: LogicSystem_7_0[],
        sysFunctionParams: LogicSystemParam_7_0[],
        models: Model_7_0[],
        modelColumns: ModelColumn_7_0[],
        dataDomains: any,
        tables: any[],
    }

    out = {
        apis: [],
        excelFile: [],
    };

    init(MD: any) {
        this.in = {
            logicInfos: MD.logicInfos as LogicInfo_7_0[],
            logicInputParams: MD.logicInputParams as LogicInputParam_7_0[],
            logicOutputParams: MD.logicOutputParams as LogicOutputParam_7_0[],
            logicVariables: MD.logicVariables as LogicVariable_7_0[],
            sqlInfos: MD.sqlInfos as SqlInfo_7_0[],
            sqlParams: MD.sqlParams as SqlParam_7_0[],
            sysFunctions: MD.sysFunctions as LogicSystem_7_0[],
            sysFunctionParams: MD.sysFunctionParams as LogicSystemParam_7_0[],
            models: MD.models as Model_7_0[],
            modelColumns: MD.modelColumns as ModelColumn_7_0[],
            dataDomains: MD.dataDomains,
            tables: MD.tables,
        }
    }

    prepare(): Iterator<string, LogicInfo_7_0[], LogicOption> {

        const logicInfos: LogicInfo_7_0[] = this.in.logicInfos;
        const logicInputParams: LogicInputParam_7_0[] = this.in.logicInputParams;
        const logicOutputParams: LogicOutputParam_7_0[] = this.in.logicOutputParams;
        const logicVariables: LogicVariable_7_0[] = this.in.logicVariables;
        const sqlInfos: SqlInfo_7_0[] = this.in.sqlInfos;
        const sqlParams: SqlParam_7_0[] = this.in.sqlParams;
        const sysFunctions: LogicSystem_7_0[] = this.in.sysFunctions;
        const sysFunctionParams: LogicSystemParam_7_0[] = this.in.sysFunctionParams;
        const models: Model_7_0[] = this.in.models;
        const modelColumns: ModelColumn_7_0[] = this.in.modelColumns;
        const tables: TableInfo_6_0[] = this.in.tables;

        // 大数据转map，提供查询效率
        const tableMap: TableMap = {};
        tables.forEach((item) => {
            tableMap[item.table.id] = item;
        });
        const modelMap: ModelMap = {};
        models.forEach((item) => {
            modelMap[item.id] = item;
        });
        const modelColumnMap: ModelColumnMap = {};
        modelColumns.forEach((item) => {
            modelColumnMap[item.id] = item;
        });
        const logicInfoMap: LogicInfoMap = {};
        logicInfos.forEach((item) => {
            logicInfoMap[item.id] = item;
        });

        const options: LogicOption = {
            logicInputParams: logicInputParams,
            logicOutputParams: logicOutputParams,
            logicVariables: logicVariables,
            sqlInfos: sqlInfos,
            sqlParams: sqlParams,
            sysFunctions: sysFunctions,
            sysFunctionParams: sysFunctionParams,
            dataDomains: this.in.dataDomains,

            // tables: tables,
            // models: models,
            // modelColumns: modelColumns,
            // logicInfos:  logicInfos,

            tableMap: tableMap,
            modelMap: modelMap,
            modelColumnMap: modelColumnMap,
            logicInfoMap: logicInfoMap,
            isHaveModel: tables.length > 0,
        }

        // 根据类名分类
        const map: Map<string, LogicInfo_7_0[]> = new Map();
        logicInfos.filter(m => m.mainType === 'BACKEND')
            .forEach(logic => {
                const capClassName = util.capFirst(logic.className);
                let logicArray = map.get(capClassName);
                if (logicArray == null) {
                    logicArray = [];
                    logicArray.push(logic);
                    map.set(capClassName, logicArray);
                } else {
                    logicArray.push(logic);
                }
            });

        let value: string[] = Array.from(map.keys());
        const itemList = value.map((m) => {
            const logicArray = map.get(m);
            // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
            return new IteratorItem(m, logicArray);
        })

        return new Iterator(itemList, options);
    }
}

export class LogicOption {
    logicInputParams: LogicInputParam_7_0[];
    logicOutputParams: LogicOutputParam_7_0[];
    logicVariables: LogicVariable_7_0[];
    sqlInfos: SqlInfo_7_0[];
    sqlParams: SqlParam_7_0[];
    sysFunctions: LogicSystem_7_0[];
    sysFunctionParams: LogicSystemParam_7_0[];
    dataDomains: any;

    // tables: any[];
    // models: Model_7_0[];
    // modelColumns: ModelColumn_7_0[];
    // logicInfos:  LogicInfo_7_0[];

    tableMap: TableMap;
    modelMap: ModelMap;
    modelColumnMap: ModelColumnMap;
    logicInfoMap: LogicInfoMap;
    isHaveModel: boolean;
}
