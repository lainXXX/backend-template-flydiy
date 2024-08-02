import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export type EndNodeData = LogicNodeData

/**
 * 逻辑节点生成代码
 */
export class EndLogicNode extends LogicNode<EndNodeData> {
    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();

        // 获取返回值的变量名称
        const apiType = logicData.apiType;
        const returnObj = logicData.outputParams.find(m => m.name !== 'message' && m.name !== 'statusCode');
        if (returnObj && apiType !== LogicGenerateUtil.DEFAULT_EXPORT_TYPE) {
            const resultVarName = LogicGenerateUtil.getVarNameById('OUTPUT', returnObj.id, logicData);
            // 生成后置的钩子函数，例如：UserMasterPlugin.afterOnPageList(outData, "pageList");
            if (returnObj.dataDomainId !== LogicManagerUtil.DATA_DOMAIN_BOOL) {
                const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
                const lowerClassName = LogicManagerUtil.toLowerFirstCase(logicData.className);
                const lowerMethodName = LogicManagerUtil.toLowerFirstCase(logicData.code);
                const upperMethodName = LogicManagerUtil.toUpperFirstCase(logicData.code);
                // 分页查询需要去除包装类，使用分页对象下的rows
                let pluginVarName = resultVarName;
                if (returnObj.isArray) {
                    pluginVarName = resultVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX;
                }
                // 连接器分页直接传入总对象并非.getRows();
                if (isPaginatedApi && logicData.subType !== 'CONNECTOR') {
                    pluginVarName = `${resultVarName}.getRows()`;
                }

                strCode = `// 后置钩子函数-->`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                const inParams = logicData.inputParams;
                if (inParams && inParams.length > 0) {
                    strCode = `${lowerClassName}Plugin.afterOn${upperMethodName}(${pluginVarName}, "${lowerMethodName}", ${LogicManagerUtil.defaultFunction});`;
                } else {
                    strCode = `${lowerClassName}Plugin.afterOn${upperMethodName}(${pluginVarName}, "${lowerMethodName}");`;
                }
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            }

            strCode = `// ${this.data.label}: 生成的代码-->`;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            // 生成返回值
            if (returnObj.isArray) {
                strCode = (`return ${resultVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX};`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
            } else {
                strCode = (`return ${resultVarName};`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
            }
        }

        return ownCode.toString();
    }
}
