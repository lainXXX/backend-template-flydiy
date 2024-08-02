import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicOutputParamVO, LogicParamBase, LogicVariableVO} from '../logic-vo';
import {LogicNodeData, ConnectorLogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export type StartNodeData = LogicNodeData

export class StartLogicNode extends LogicNode<StartNodeData> {
    /**
     * 逻辑节点生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();

        const pageParamNames = ['inPageIndex', 'inPageSize'];
        const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
        // 高级查询
        const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);

        // 生成前置的钩子函数，例如：UserMasterPlugin.beforeOnPageList(query, pageSize, pageIndex, "pageList");
        const inParams = logicData.inputParams;
        if (inParams && inParams.length > 0) {
            const inParamTypeList: string[] = [];
            inParams.forEach(m => {
                const lowerPropertyName = LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(m.name);
                // 分页查询需要去除pageIndex、pageSize参数
                if (isPaginatedApi && pageParamNames.includes(lowerPropertyName)) {
                    return;
                }
                if (lowerPropertyName) {
                    if (m.isArray) {
                        inParamTypeList.push(`${lowerPropertyName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`);
                    } else {
                        inParamTypeList.push(`${lowerPropertyName}`);
                    }
                }
            });

            // 高级查询需要特殊处理：将String转换为对象后，使用转换后的对象为钩子函数的入参，见：ActionLogicNode
            //    示例：ParentAdvanceListOneCriteria varInAdvance = cn.hutool.json.JSONUtil.toBean(inAdvance, ParentAdvanceListOneCriteria.class);
            //              UserMasterPlugin.beforeOnAdvancePageList(varInAdvance, "advancePageList");
            if (inParamTypeList.length > 0) {
                strCode = `// 构建上下文`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                strCode = `Map<String, Object> ${LogicManagerUtil.defaultFunction} = new HashMap<>();`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                inParamTypeList.forEach(m => {
                    strCode = `${LogicManagerUtil.defaultFunction}.put("${m}", ${m});`;
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                });
            }
            if (!isAdvance) {
                const lowerClassName = LogicManagerUtil.toLowerFirstCase(logicData.className);
                const lowerMethodName = LogicManagerUtil.toLowerFirstCase(logicData.code);
                const upperMethodName = LogicManagerUtil.toUpperFirstCase(logicData.code);
                const inParamType = inParamTypeList.join(', ');
                // 下载模板无需调用Service的方法，需要改成代码模板进行判断    连接器暂时无需钩子函数
                if (logicData.apiType !== 'DOWNLOAD_TEMPLATE') {
                    strCode = `// 前置钩子函数-->`;
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                    strCode = `${lowerClassName}Plugin.beforeOn${upperMethodName}(${inParamType}, "${lowerMethodName}", ${LogicManagerUtil.defaultFunction});`;
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                }
            }
        }

        strCode = `// ${this.data.label}: 生成的返回值对象-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 生成所有的出参定义（只生成基础类型）
        const outParams = logicData.outputParams;
        outParams.forEach(outParam => {
            const varCode = this.getParamDataType(this.logicType, 'OUTPUT', outParam, logicData);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
        });

        // 生成所有的自定义变量定义
        strCode = `// ${this.data.label}: 生成的自定义变量-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        const customVariables = logicData.variables.filter(m => m.isCustom === '1' && m.parentId === LogicGenerateUtil.DEFAULT_ROOT_ID);
        customVariables.forEach(variable => {
            const varCode = this.getParamDataType(this.logicType, 'VARIABLE', variable, logicData);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
        });

        let nextNodeCode = '';
        if (this.nextLogicNode) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        }
        return ownCode.toString();
    }

    /**
     * 根据前后端的不同，生成对象定义数据
     * 1.  如果传入主对象：variableVO
     *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
     * 2.  如果不传入主对象：logicData
     *    生成规则：mainVar = mainAssign
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param paramType  变量类型：INPUT、OUTPUT、VARIABLE
     * @param param 参数对象
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     */
    getParamDataType<T extends LogicParamBase<T>>(logicType: string, paramType: string, param: T, logicData: LogicGenerateData): string {
        let varCode = '';
        // const param = LogicGenerateUtil.getParamById(paramType, paramId, logicData);
        if (!param) {
            return '';
        }
        // const varName = LogicGenerateUtil.getVarNameById(paramType, paramId, logicData);
        const varName = LogicManagerUtil.getVarNameByParam(paramType, param);
        let varRealType = LogicGenerateUtil.getParamDataType(logicType, paramType, param, logicData, undefined);
        if (param.isArray && param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
        } else if (param.isArray) {
            varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
        } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>       连接器的分页有第一层及对象定义
            const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType) && logicData.subType !== 'CONNECTOR';
            if (isPaginatedApi && paramType === 'OUTPUT') {
                // 如果为分页查询，为分页的包装类
                varRealType = `PageData<${varRealType}>`;
            }
            varCode = `${varRealType} ${varName} = new ${varRealType}();`;
        } else if (paramType === 'OUTPUT' && logicData.apiType === 'START_WORK_FLOW') {
            varCode = `ResponseInfo<Object> ${varName} = null;`;
        } else {
            varCode = `${varRealType} ${varName} = null;`;
        }
        return varCode;
    }
}
